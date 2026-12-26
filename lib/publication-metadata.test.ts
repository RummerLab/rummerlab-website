import { describe, expect, it } from 'vitest';
import { generateMetadata } from '@/app/publications/[slug]/page';
import { getPaperSlug } from '@/lib/paper-shared';
import { getPapers } from '@/lib/papers';

const papersWithItalics = getPapers().filter((paper) => paper.title?.includes('<i>'));

describe('publication page metadata', () => {
  it('has papers with italic species names to check', () => {
    expect(papersWithItalics.length).toBeGreaterThan(0);
  });

  it.each(papersWithItalics.map((paper) => getPaperSlug(paper.filename)))(
    'uses a plain-text title for %s',
    async (slug) => {
      const metadata = await generateMetadata({ params: Promise.resolve({ slug }) });
      expect(metadata.title).toMatch(/ \| RummerLab$/);
      for (const text of [
        metadata.title,
        metadata.description,
        metadata.openGraph?.title,
        metadata.twitter?.title,
      ]) {
        expect(text).not.toMatch(/<\/?i>/);
      }
    },
  );
});
