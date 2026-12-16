import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import {
  BROCK_BERGESETH_SCHOLAR_ID,
  DEFAULT_SCHOLAR_ID,
} from '@/lib/news';

const {
  getAllowedScholarIdsMock,
  getScholarByIdMock,
  getPublicationsPageMock,
  getCoAuthorsMock,
} = vi.hoisted(() => ({
  getAllowedScholarIdsMock: vi.fn(),
  getScholarByIdMock: vi.fn(),
  getPublicationsPageMock: vi.fn(),
  getCoAuthorsMock: vi.fn(),
}));

vi.mock('@/lib/scholarly', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/scholarly')>();
  return {
    ...actual,
    getAllowedScholarIds: getAllowedScholarIdsMock,
    getScholarById: getScholarByIdMock,
    getPublicationsPage: getPublicationsPageMock,
    getCoAuthors: getCoAuthorsMock,
  };
});

import { GET as getScholar } from '@/app/api/scholar/[id]/route';
import { GET as getScholarPublications } from '@/app/api/scholar/[id]/publications/route';
import { GET as getScholarNews } from '@/app/api/scholar/[id]/news/route';
import { GET as getScholarTeam } from '@/app/api/scholar/[id]/team/route';
import { GET as getScholarCollaborators } from '@/app/api/scholar/[id]/collaborators/route';
import { GET as getScholarRoot } from '@/app/api/scholar/route';
import { GET as getPublication } from '@/app/api/publication/[publicationId]/route';

describe('scholar API routes', () => {
  beforeEach(() => {
    getAllowedScholarIdsMock.mockResolvedValue([DEFAULT_SCHOLAR_ID, BROCK_BERGESETH_SCHOLAR_ID]);
    getScholarByIdMock.mockResolvedValue({
      name: 'Test Scholar',
      coauthors: [],
      publications: [],
    });
    getPublicationsPageMock.mockResolvedValue({
      id: DEFAULT_SCHOLAR_ID,
      total: 1,
      limit: 50,
      offset: 0,
      publications: [{ title: 'Example paper' }],
    });
    getCoAuthorsMock.mockResolvedValue([{ name: 'Brock Bergseth', scholar_id: BROCK_BERGESETH_SCHOLAR_ID }]);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('redirects /api/scholar to Jodie Rummer’s default profile', async () => {
    const res = await getScholarRoot(
      new NextRequest('https://rummerlab.com/api/scholar'),
    );
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe(
      `https://rummerlab.com/api/scholar/${DEFAULT_SCHOLAR_ID}`,
    );
  });

  it.each([
    ['Jodie Rummer', DEFAULT_SCHOLAR_ID],
    ['Brock Bergseth', BROCK_BERGESETH_SCHOLAR_ID],
  ])('returns a profile payload for %s (%s)', async (_label, scholarId) => {
    getScholarByIdMock.mockResolvedValueOnce({
      name: _label,
      scholar_id: scholarId,
      coauthors: [],
      publications: [],
    });

    const res = await getScholar(new Request('https://rummerlab.com'), {
      params: Promise.resolve({ id: scholarId }),
    });
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual(
      expect.objectContaining({ name: _label }),
    );
    expect(getScholarByIdMock).toHaveBeenCalledWith(scholarId);
  });

  it('rejects unknown scholar IDs with 400', async () => {
    const res = await getScholar(new Request('https://rummerlab.com'), {
      params: Promise.resolve({ id: 'UnknownScholar999' }),
    });
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({ message: 'Invalid scholar id' });
  });

  it.each([DEFAULT_SCHOLAR_ID, BROCK_BERGESETH_SCHOLAR_ID])(
    'returns publications for allowed scholar %s',
    async (scholarId) => {
      getPublicationsPageMock.mockResolvedValueOnce({
        id: scholarId,
        total: 2,
        limit: 10,
        offset: 0,
        publications: [{ title: 'A' }, { title: 'B' }],
      });

      const res = await getScholarPublications(
        new NextRequest(
          `https://rummerlab.com/api/scholar/${scholarId}/publications?limit=10&offset=0`,
        ),
        { params: Promise.resolve({ id: scholarId }) },
      );
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toEqual(
        expect.objectContaining({
          id: scholarId,
          total: 2,
          publications: expect.any(Array),
        }),
      );
      expect(getPublicationsPageMock).toHaveBeenCalledWith({
        scholarId,
        limit: 10,
        offset: 0,
      });
    },
  );

  it.each([DEFAULT_SCHOLAR_ID, BROCK_BERGESETH_SCHOLAR_ID])(
    'returns a news/media page for allowed scholar %s',
    async (scholarId) => {
      const res = await getScholarNews(
        new NextRequest(
          `https://rummerlab.com/api/scholar/${scholarId}/news?limit=5&offset=0`,
        ),
        { params: Promise.resolve({ id: scholarId }) },
      );
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toEqual(
        expect.objectContaining({
          id: scholarId,
          total: expect.any(Number),
          limit: 5,
          offset: 0,
          media: expect.any(Array),
        }),
      );
    },
  );

  it('serves the RummerLab team only for Jodie’s scholar ID', async () => {
    const ok = await getScholarTeam(
      new NextRequest(`https://rummerlab.com/api/scholar/${DEFAULT_SCHOLAR_ID}/team`),
      { params: Promise.resolve({ id: DEFAULT_SCHOLAR_ID }) },
    );
    expect(ok.status).toBe(200);
    const team = await ok.json();
    expect(Array.isArray(team)).toBe(true);
    expect(team.length).toBeGreaterThan(0);
    expect(team[0]).toEqual(
      expect.objectContaining({
        name: expect.any(String),
        image: expect.stringContaining('https://rummerlab.com'),
      }),
    );

    const blocked = await getScholarTeam(
      new NextRequest(
        `https://rummerlab.com/api/scholar/${BROCK_BERGESETH_SCHOLAR_ID}/team`,
      ),
      { params: Promise.resolve({ id: BROCK_BERGESETH_SCHOLAR_ID }) },
    );
    expect(blocked.status).toBe(400);
    await expect(blocked.json()).resolves.toEqual({ error: 'Invalid scholar ID' });
  });

  it('returns coauthors for collaborators queries', async () => {
    const res = await getScholarCollaborators(
      new NextRequest(
        `https://rummerlab.com/api/scholar/${DEFAULT_SCHOLAR_ID}/collaborators?id=${DEFAULT_SCHOLAR_ID}`,
      ),
    );
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual([
      { name: 'Brock Bergseth', scholar_id: BROCK_BERGESETH_SCHOLAR_ID },
    ]);
    expect(getCoAuthorsMock).toHaveBeenCalledWith(DEFAULT_SCHOLAR_ID);
  });

  it('requires an id query param on collaborators', async () => {
    const res = await getScholarCollaborators(
      new NextRequest(
        `https://rummerlab.com/api/scholar/${DEFAULT_SCHOLAR_ID}/collaborators`,
      ),
    );
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({ error: "Missing 'id' parameter" });
  });

  it('accepts Jodie’s ID on /api/publication/[publicationId]', async () => {
    const res = await getPublication(new Request('https://rummerlab.com'), {
      params: Promise.resolve({ publicationId: DEFAULT_SCHOLAR_ID }),
    });
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual(
      expect.objectContaining({
        publications: expect.any(Array),
      }),
    );
  });
});
