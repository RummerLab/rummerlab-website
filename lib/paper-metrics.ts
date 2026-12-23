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

/** Null when there is no record. Throws when the lookup failed. */
const fetchJson = async (url: string): Promise<unknown | null> => {
  const response = await fetch(url, {
    next: { revalidate: PAPER_METRICS_REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(20_000),
    headers: { Accept: 'application/json' },
  });
  if (response.ok) return response.json();
  if (await isNoRecord(response)) return null;
  throw new Error(`${url} returned ${response.status}`);
};

/** Carries the counts from the lookups that did work. */
class PaperMetricsError extends Error {
  constructor(
    readonly partial: PaperMetrics,
    cause: unknown,
  ) {
    super(`Could not fetch all metrics for ${partial.doi}`, { cause });
  }
}

const parsePaperMetrics = (doi: string, bodies: [unknown, unknown, unknown]): PaperMetrics => {
  const [crossrefBody, altmetricBody, gscholarBody] = bodies;

  const crossref =
    typeof (crossrefBody as { message?: { 'is-referenced-by-count'?: number } } | null)?.message?.[
      'is-referenced-by-count'
    ] === 'number'
      ? (crossrefBody as { message: { 'is-referenced-by-count': number } }).message[
          'is-referenced-by-count'
        ]
      : 0;

  const altmetricRaw = (altmetricBody as { score?: number } | null)?.score;
  const altmetric = typeof altmetricRaw === 'number' ? Math.round(altmetricRaw) : 0;

  const gscholarRaw = (gscholarBody as { citations?: number } | null)?.citations;
  const gscholar = typeof gscholarRaw === 'number' ? gscholarRaw : 0;

  return { doi, crossref, altmetric, gscholar };
};

const emptyMetrics = (doi: string): PaperMetrics => ({
  doi,
  crossref: 0,
  altmetric: 0,
  gscholar: 0,
});

// Throws if any lookup failed, so that unstable_cache never stores it as zero.
const loadPaperMetrics = async (doi: string): Promise<PaperMetrics> => {
  const encoded = encodeURIComponent(doi);

  const results = await Promise.allSettled([
    fetchJson(`https://api.crossref.org/works/${encoded}`),
    fetchJson(`${API_BASE}/altmetric/${encoded}`),
    fetchJson(`${API_BASE}/google-citations/${encoded}`),
  ]);

  const [crossref, altmetric, gscholar] = results.map((result) =>
    result.status === 'fulfilled' ? result.value : null,
  );
  const metrics = parsePaperMetrics(doi, [crossref, altmetric, gscholar]);

  const failure = results.find((result) => result.status === 'rejected');
  if (failure) throw new PaperMetricsError(metrics, failure.reason);

  return metrics;
};

/** `failed` means some counts are missing and the answer should not be kept for long. */
export const getPaperMetricsResult = async (
  doi: string,
): Promise<{ metrics: PaperMetrics; failed: boolean }> => {
  const trimmed = doi.trim();
  if (!trimmed) {
    return { metrics: emptyMetrics(''), failed: false };
  }

  try {
    const metrics = await unstable_cache(
      () => loadPaperMetrics(trimmed),
      ['paper-metrics', trimmed],
      { revalidate: PAPER_METRICS_REVALIDATE_SECONDS },
    )();
    return { metrics, failed: false };
  } catch (error) {
    console.error('Error fetching paper metrics:', error);
    const metrics = error instanceof PaperMetricsError ? error.partial : emptyMetrics(trimmed);
    return { metrics, failed: true };
  }
};

// Reading this lowers the revalidate time of the page that renders it.
const retrySoon = unstable_cache(async () => true, ['paper-metrics-retry'], {
  revalidate: 300,
});

/** For pages: after a failed lookup the page is regenerated again within minutes. */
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
