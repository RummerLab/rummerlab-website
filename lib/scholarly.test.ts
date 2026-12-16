import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BROCK_BERGESETH_SCHOLAR_ID,
  DEFAULT_SCHOLAR_ID,
  getAllowedScholarIds,
  isAllowedScholarId,
  KNOWN_SCHOLAR_IDS,
} from '@/lib/scholarly';

describe('isAllowedScholarId', () => {
  it('accepts known RummerLab and Brock Bergseth IDs even when the API list is empty', () => {
    expect(isAllowedScholarId(DEFAULT_SCHOLAR_ID, [])).toBe(true);
    expect(isAllowedScholarId(BROCK_BERGESETH_SCHOLAR_ID, [])).toBe(true);
    expect(KNOWN_SCHOLAR_IDS).toContain(DEFAULT_SCHOLAR_ID);
    expect(KNOWN_SCHOLAR_IDS).toContain(BROCK_BERGESETH_SCHOLAR_ID);
  });

  it('accepts IDs present only in the API allowlist', () => {
    expect(isAllowedScholarId('CustomScholarID12', ['CustomScholarID12'])).toBe(true);
  });

  it('rejects empty and unknown IDs', () => {
    expect(isAllowedScholarId('', [])).toBe(false);
    expect(isAllowedScholarId('not-a-real-id', [])).toBe(false);
  });
});

describe('getAllowedScholarIds', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('merges known IDs into a successful upstream scholars list', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ scholars: [DEFAULT_SCHOLAR_ID, 'AnotherScholarID1'] }),
      }),
    );

    const ids = await getAllowedScholarIds();
    expect(ids).toEqual(
      expect.arrayContaining([
        DEFAULT_SCHOLAR_ID,
        BROCK_BERGESETH_SCHOLAR_ID,
        'AnotherScholarID1',
      ]),
    );
  });

  it('falls back to known IDs when the upstream scholars list fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({ error: 'unavailable' }),
      }),
    );

    await expect(getAllowedScholarIds()).resolves.toEqual(
      expect.arrayContaining([DEFAULT_SCHOLAR_ID, BROCK_BERGESETH_SCHOLAR_ID]),
    );
  });
});
