import type { Author } from '@/types/scholarly';
import * as https from 'node:https';
import { URL } from 'node:url';
import {
  BROCK_BERGESETH_SCHOLAR_ID,
  DEFAULT_SCHOLAR_ID,
  KNOWN_SCHOLAR_IDS,
} from '@/lib/news';

const API_BASE = 'https://api.rummerlab.com';

export { BROCK_BERGESETH_SCHOLAR_ID, DEFAULT_SCHOLAR_ID, KNOWN_SCHOLAR_IDS };

/** True when `id` is a known lab/embed ID or appears in the API allowlist. */
export function isAllowedScholarId(id: string, allowedIds: readonly string[]): boolean {
  if (!id) {
    return false;
  }
  if ((KNOWN_SCHOLAR_IDS as readonly string[]).includes(id)) {
    return true;
  }
  return allowedIds.includes(id);
}

const FETCH_REVALIDATE_SECONDS = 604800; // 1 week
const FETCH_TIMEOUT_MS = 15_000;

/** Per-request options — AbortSignal must not be module-scoped or it expires after first timeout. */
const getFetchOptions = () =>
  ({
    next: { revalidate: FETCH_REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  }) as const;

const GSCHOLAR_TIMEOUT_MS = 15_000;

/**
 * GET JSON without Next.js `fetch` Data Cache (avoids 2MB limit on /scholar/.../gscholar).
 */
function fetchGscholarJson(urlString: string): Promise<{
  ok: boolean;
  status: number;
  body: unknown;
}> {
  return new Promise((resolve, reject) => {
    const u = new URL(urlString);
    const req = https.request(
      {
        hostname: u.hostname,
        port: u.port || 443,
        path: `${u.pathname}${u.search}`,
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': 'rummerlab-site/1.0',
        },
        timeout: GSCHOLAR_TIMEOUT_MS,
      },
      (res) => {
        const status = res.statusCode ?? 500;
        const chunks: Buffer[] = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          let body: unknown;
          try {
            body = text ? JSON.parse(text) : null;
          } catch {
            body = null;
          }
          const ok = status >= 200 && status < 300;
          resolve({ ok, status, body });
        });
      }
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Scholar gscholar request timeout'));
    });
    req.end();
  });
}

/** Safe default when external scholarly API is unreachable (e.g. at build time on Vercel). */
const EMPTY_SCHOLAR: Partial<Author> = {
  coauthors: [],
  publications: [],
};

export async function getScholarById(id: string) {
  return getScholarProfileById(id);
}

/** New split endpoint: profile only (no publications, no media). */
export async function getScholarProfileById(id: string): Promise<Partial<Author>> {
  try {
    if (!id) {
      throw new Error('Id is empty.');
    }
    const url = `${API_BASE}/scholar/${encodeURIComponent(id)}/gscholar`;
    const { ok, status, body } = await fetchGscholarJson(url);

    if (!ok) {
      const errMsg = (body as { error?: string } | null)?.error;
      // Use %s placeholders so user-controlled values are never treated as format strings.
      console.error(
        'Scholarly API returned %s for %s: %s',
        status,
        url,
        errMsg ?? 'non-OK response'
      );
      return EMPTY_SCHOLAR;
    }
    return (body && typeof body === 'object' ? body : EMPTY_SCHOLAR) as Partial<Author>;
  } catch (error) {
    console.error('Error fetching scholar data:', error);
    return EMPTY_SCHOLAR;
  }
}

/** Resolve scholar by name via GET /scholars then GET /scholar/<id> (no name-search on API). */
export async function getScholarByName(name: string) {
  if (!name) {
    throw new Error('Name is empty');
  }
  const listRes = await fetch(`${API_BASE}/scholars`, getFetchOptions());
  if (!listRes.ok) {
    const errBody = await listRes.json().catch(() => ({}));
    throw new Error(
      (errBody as { error?: string })?.error ?? `Could not list scholars (${listRes.status})`
    );
  }
  const { scholars } = (await listRes.json()) as { scholars: string[] };
  if (!Array.isArray(scholars)) {
    throw new Error('Invalid scholars response');
  }
  const normalizedName = name.trim().toLowerCase();
  for (const scholarId of scholars) {
    const scholar = await getScholarById(scholarId);
    if (!scholar || scholar === EMPTY_SCHOLAR) continue;
    const fullName =
      (scholar as { name?: string }).name ??
      (scholar as { full_name?: string }).full_name ??
      '';
    if (fullName.trim().toLowerCase() === normalizedName) {
      return scholar;
    }
  }
  throw new Error(`Author not found: ${name}`);
}

export async function getPublications(scholarId: string) {
  if (!scholarId) {
    throw new Error('Scholar ID is empty');
  }
  const page = await getPublicationsPage({ scholarId, limit: 50, offset: 0 });
  return Array.isArray(page.publications) ? page.publications : [];
}

export async function getCoAuthors(id: string) {
  if (!id) {
    return [];
  }
  const scholar = await getScholarById(id);
  return Array.isArray(scholar?.coauthors) ? scholar.coauthors : [];
}

export type { ScholarNewsPage } from '@/lib/news';

/** Local curated media (Scholar `/news` API retired). */
export { fetchNewsPage as getNewsPage } from '@/lib/news';

export type ScholarPublicationsPage = {
  id: string;
  total: number;
  limit: number;
  offset: number;
  publications: unknown[];
};

export async function getPublicationsPage(params: { scholarId: string; limit?: number; offset?: number }) {
  const { scholarId, limit = 50, offset = 0 } = params;
  if (!scholarId) {
    return { id: '', total: 0, limit, offset, publications: [] } as const;
  }

  const url = `${API_BASE}/scholar/${encodeURIComponent(scholarId)}/publications?limit=${encodeURIComponent(
    String(limit)
  )}&offset=${encodeURIComponent(String(offset))}`;

  try {
    const response = await fetch(url, getFetchOptions());
    if (!response.ok) {
      return { id: scholarId, total: 0, limit, offset, publications: [] } as const;
    }
    const json = (await response.json()) as Partial<ScholarPublicationsPage>;
    return {
      id: typeof json.id === 'string' ? json.id : scholarId,
      total: typeof json.total === 'number' ? json.total : 0,
      limit: typeof json.limit === 'number' ? json.limit : limit,
      offset: typeof json.offset === 'number' ? json.offset : offset,
      publications: Array.isArray(json.publications) ? json.publications : [],
    };
  } catch (error) {
    console.error('Error fetching scholar publications:', error);
    return { id: scholarId, total: 0, limit, offset, publications: [] } as const;
  }
}

function mergeKnownScholarIds(ids: readonly string[]): string[] {
  const merged = new Set<string>([...KNOWN_SCHOLAR_IDS, ...ids.filter(Boolean)]);
  return Array.from(merged);
}

/** Scholar IDs from API (GET /scholars), always including known lab/embed IDs. */
export async function getAllowedScholarIds(): Promise<string[]> {
  try {
    const response = await fetch(`${API_BASE}/scholars`, getFetchOptions());
    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      console.error(
        'Scholars list failed: %s',
        (errBody as { error?: string })?.error ?? response.status
      );
      return mergeKnownScholarIds([]);
    }
    const json = (await response.json()) as { scholars?: string[] };
    const list = json?.scholars;
    if (Array.isArray(list) && list.length > 0) {
      return mergeKnownScholarIds(list);
    }
    return mergeKnownScholarIds([]);
  } catch (error) {
    console.error('Error fetching scholar list:', error);
    return mergeKnownScholarIds([]);
  }
}

/** Not supported by api.rummerlab.com. */
export async function searchPublication(query: string) {
  void query;
  throw new Error('searchPublication is not supported by api.rummerlab.com');
}

/** Not supported by api.rummerlab.com. */
export async function publicationRelated(publicationId: string) {
  void publicationId;
  throw new Error('publicationRelated is not supported by api.rummerlab.com');
}

/** Not supported by api.rummerlab.com. */
export async function publicationCitedBy(publicationId: string) {
  void publicationId;
  throw new Error('publicationCitedBy is not supported by api.rummerlab.com');
}
