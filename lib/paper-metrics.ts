import paperMetadata from '@/data/papers.json';
import { unstable_cache } from 'next/cache';

export const PAPER_METRICS_REVALIDATE_SECONDS = 86400;

export interface PaperMetrics {
  doi: string;
  crossref: number;
  altmetric: number;
  gscholar: number;
}

const API_BASE = 'https://api.rummerlab.com';

/**
 * A service's answer that it has no record of a DOI: a 404, or the lab API's
 * 401 saying the paper was not found or its authors are not on the allowlist.
 */
const isNoRecord = async (response: Response): Promise<boolean> => {
  if (response.status === 404) return true;
  if (response.status !== 401) return false;
  const body = (await response.json().catch(() => null)) as { last_fetched_result?: string } | null;
  return ['not_found', 'author_not_allowed'].includes(body?.last_fetched_result ?? '');
};

// Crossref limits how often it can be asked (one list query a second, one at a
// time), so the whole catalogue is asked for in as few requests as possible.
// A comma separates filters, so a DOI containing one is looked up on its own.
const BATCHABLE_DOI = /^10\.\d{4,9}\/[^\s,]+$/;
const CROSSREF_URL_LIMIT = 4000;
const CROSSREF_ATTEMPTS = 6;
const CROSSREF_BUILD_SPREAD_MS = 5_000;

let catalogue: Set<string> | null = null;

// Worked out on first use: PublicationsBrowser imports this module too, and
// top-level code here would put papers.json in the browser bundle.
const getCatalogue = (): Set<string> =>
  (catalogue ??= new Set(
    Object.values(paperMetadata as Record<string, { doi?: string }>)
      .map((paper) => paper.doi?.trim().toLowerCase() ?? '')
      .filter((doi) => BATCHABLE_DOI.test(doi))
      .sort(),
  ));

/** Batch query URLs covering the DOIs, each no longer than the limit. */
export const crossrefBatchUrls = (dois: string[], limit = CROSSREF_URL_LIMIT): string[] => {
  const toUrl = (filters: string[]) =>
    `https://api.crossref.org/works?filter=${filters.join(',')}&select=DOI,is-referenced-by-count&rows=${filters.length}`;
  const batches: string[][] = [];
  for (const doi of dois) {
    const filter = `doi:${encodeURIComponent(doi)}`;
    const last = batches.at(-1);
    if (last && toUrl([...last, filter]).length <= limit) last.push(filter);
    else batches.push([filter]);
  }
  return batches.map(toUrl);
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Build workers start together and do not share memory. They spread out, so that
// later ones find the answer in the data cache, and retry a "too many requests".
const fetchCrossrefBatch = async (url: string): Promise<Response> => {
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    await wait(Math.random() * CROSSREF_BUILD_SPREAD_MS);
  }

  for (let attempt = 1; ; attempt += 1) {
    const response = await fetch(url, {
      next: { revalidate: PAPER_METRICS_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(20_000),
      headers: { Accept: 'application/json' },
    });
    if (response.status !== 429 || attempt === CROSSREF_ATTEMPTS) return response;
    await wait(attempt * 1500 + Math.random() * 2000);
  }
};

/** Citation counts by lowercase DOI. Throws unless every batch answered. */
const loadCatalogueCounts = async (): Promise<Record<string, number>> => {
  const counts: Record<string, number> = {};
  for (const [index, url] of crossrefBatchUrls([...getCatalogue()]).entries()) {
    if (index > 0) await wait(1000);
    const response = await fetchCrossrefBatch(url);
    if (!response.ok) throw new Error(`Crossref batch returned ${response.status}`);
    const body = (await response.json()) as {
      message?: { items?: { DOI: string; 'is-referenced-by-count'?: number }[] };
    };
    const items = body.message?.items;
    if (!Array.isArray(items)) throw new Error('Crossref batch returned no items');
    for (const item of items) {
      counts[item.DOI.toLowerCase()] = item['is-referenced-by-count'] ?? 0;
    }
  }
  return counts;
};

let pendingCounts: Promise<Record<string, number>> | null = null;

/** One cached map for the list page, the paper pages and the API route. */
const getCatalogueCounts = (): Promise<Record<string, number>> =>
  unstable_cache(
    () => {
      // Pages rendered side by side share the request.
      pendingCounts ??= loadCatalogueCounts().finally(() => {
        pendingCounts = null;
      });
      return pendingCounts;
    },
    // The DOIs are in the key, so adding a paper asks again.
    ['crossref-counts', [...getCatalogue()].join(',')],
    { revalidate: PAPER_METRICS_REVALIDATE_SECONDS },
  )();

type MetricSource = 'crossref' | 'altmetric' | 'gscholar';

const lookupUrl: Record<MetricSource, (doi: string) => string> = {
  crossref: (doi) => `https://api.crossref.org/works/${doi}`,
  altmetric: (doi) => `${API_BASE}/altmetric/${doi}`,
  gscholar: (doi) => `${API_BASE}/google-citations/${doi}`,
};

const readCount: Record<MetricSource, (body: unknown) => number> = {
  crossref: (body) => {
    const count = (body as { message?: { 'is-referenced-by-count'?: unknown } } | null)?.message?.[
      'is-referenced-by-count'
    ];
    return typeof count === 'number' ? count : 0;
  },
  altmetric: (body) => {
    const score = (body as { score?: unknown } | null)?.score;
    return typeof score === 'number' ? Math.round(score) : 0;
  },
  gscholar: (body) => {
    const citations = (body as { citations?: unknown } | null)?.citations;
    return typeof citations === 'number' ? citations : 0;
  },
};

/**
 * One count, zero when the service has no record. A failed lookup throws, so
 * unstable_cache never stores it and keeps any earlier count. Each source has
 * its own entry, so one that is down does not take the others with it.
 */
const lookUpCount = async (source: MetricSource, doi: string): Promise<number> => {
  if (source === 'crossref' && getCatalogue().has(doi.toLowerCase())) {
    // Missing from a successful answer means Crossref has no record.
    return (await getCatalogueCounts())[doi.toLowerCase()] ?? 0;
  }

  const url = lookupUrl[source](encodeURIComponent(doi));
  return unstable_cache(
    async () => {
      const response = await fetch(url, {
        next: { revalidate: PAPER_METRICS_REVALIDATE_SECONDS },
        signal: AbortSignal.timeout(20_000),
        headers: { Accept: 'application/json' },
      });
      if (response.ok) return readCount[source](await response.json());
      if (await isNoRecord(response)) return 0;
      throw new Error(`${url} returned ${response.status}`);
    },
    ['paper-metric', source, doi],
    { revalidate: PAPER_METRICS_REVALIDATE_SECONDS },
  )();
};

/** `failed` means some counts are missing and the answer should not be kept for long. */
export const getPaperMetricsResult = async (
  doi: string,
): Promise<{ metrics: PaperMetrics; failed: boolean }> => {
  const trimmed = doi.trim();
  const metrics: PaperMetrics = { doi: trimmed, crossref: 0, altmetric: 0, gscholar: 0 };
  if (!trimmed) {
    return { metrics, failed: false };
  }

  let failed = false;
  await Promise.all(
    (['crossref', 'altmetric', 'gscholar'] as const).map(async (source) => {
      try {
        metrics[source] = await lookUpCount(source, trimmed);
      } catch (error) {
        console.error('Error fetching paper metrics:', error);
        failed = true;
      }
    }),
  );
  return { metrics, failed };
};

// Reading this lowers the revalidate time of the page that renders it. Only small
// badges are affected, so an hour is soon enough.
const retrySoon = unstable_cache(async () => true, ['paper-metrics-retry'], {
  revalidate: 3600,
});

/** For pages: after a failed lookup the page is regenerated again within the hour. */
export const getPaperMetrics = async (doi: string): Promise<PaperMetrics> => {
  const { metrics, failed } = await getPaperMetricsResult(doi);
  if (failed) await retrySoon();
  return metrics;
};

const METRICS_CONCURRENCY = 8;

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let index = 0;

  const worker = async () => {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await fn(items[current]!);
    }
  };

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

export interface PaperMetricsLookupOptions {
  scholarCitationsFallback?: number;
}

/** Batch-fetch metrics keyed by DOI (daily cache per DOI). */
export const getPapersMetricsMap = async (
  dois: string[],
  options?: PaperMetricsLookupOptions,
): Promise<Record<string, PaperMetrics>> => {
  const unique = [...new Set(dois.map((d) => d.trim()).filter(Boolean))];
  if (unique.length === 0) return {};

  const entries = await mapWithConcurrency(unique, METRICS_CONCURRENCY, async (doi) => {
    const metrics = await getPaperMetrics(doi);
    const fallback = options?.scholarCitationsFallback;
    const gscholar =
      metrics.gscholar > 0
        ? metrics.gscholar
        : typeof fallback === 'number' && fallback > 0
          ? fallback
          : metrics.gscholar;
    return [doi, { ...metrics, gscholar }] as const;
  });

  return Object.fromEntries(entries);
};

export const getPapersMetricsMapForPapers = async (
  papers: { doi?: string; scholar_citations?: number }[],
): Promise<Record<string, PaperMetrics>> => {
  const dois = papers.map((p) => p.doi).filter((d): d is string => Boolean(d?.trim()));
  const map: Record<string, PaperMetrics> = {};

  const unique = [...new Set(dois.map((d) => d.trim()))];
  const entries = await mapWithConcurrency(unique, METRICS_CONCURRENCY, async (doi) => {
    const paper = papers.find((p) => p.doi?.trim() === doi);
    const metrics = await getPaperMetrics(doi);
    const fallback = paper?.scholar_citations ?? 0;
    const gscholar = metrics.gscholar > 0 ? metrics.gscholar : fallback > 0 ? fallback : 0;
    return [doi, { ...metrics, gscholar }] as const;
  });

  for (const [doi, metrics] of entries) {
    map[doi] = metrics;
  }
  return map;
};

export const resolvePaperMetrics = (
  metricsByDoi: Record<string, PaperMetrics>,
  doi: string | undefined,
  scholarCitationsFallback = 0,
): PaperMetrics | null => {
  if (!doi?.trim()) return null;
  const key = doi.trim();
  const live = metricsByDoi[key];
  if (live) {
    const gscholar =
      live.gscholar > 0
        ? live.gscholar
        : scholarCitationsFallback > 0
          ? scholarCitationsFallback
          : 0;
    return { ...live, gscholar };
  }
  if (scholarCitationsFallback > 0) {
    return {
      doi: key,
      crossref: 0,
      altmetric: 0,
      gscholar: scholarCitationsFallback,
    };
  }
  return null;
};
