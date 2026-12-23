import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
import { buttonClasses } from '@/components/layout/ButtonLink';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  MEDIA_KIT_ZIP_PATH,
  getMediaKitFileUrl,
  mediaKitBrands,
  type MediaKitAsset,
} from '@/data/media-kit';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Media Kit | RummerLab',
  description:
    'Download official logos for RummerLab, the Physioshark Project, Fenua FINdex, and Professor Jodie Rummer in SVG and PNG, including white versions for dark backgrounds.',
  alternates: { canonical: '/media-kit' },
};

const downloadButtonClass =
  'inline-flex min-h-10 items-center justify-center rounded-lg border border-gray-300 px-3.5 py-1.5 text-sm font-semibold text-gray-900 transition-colors hover:border-gray-400 hover:bg-gray-100 dark:border-gray-700 dark:text-white dark:hover:bg-white/10';
const inlineLinkClass =
  'text-lagoon-700 underline decoration-lagoon-600/30 underline-offset-4 hover:decoration-lagoon-600 dark:text-lagoon-300 dark:decoration-lagoon-300/40';

function AssetCard({ asset }: { asset: MediaKitAsset }) {
  return (
    <li className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
      <div
        className={cn(
          'relative h-48 border-b border-gray-200 dark:border-gray-800',
          asset.background === 'dark' ? 'bg-gray-950' : 'bg-white',
        )}
      >
        <Image
          src={getMediaKitFileUrl(asset.previewFilename)}
          alt={`${asset.name} preview`}
          fill
          sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
          quality={85}
          className="object-contain p-6"
        />
      </div>
      <div className="space-y-3 p-5">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">{asset.name}</h3>
          <p className="text-sm text-muted">
            For {asset.background} backgrounds · PNG {asset.width}×{asset.height}px
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {asset.files.map((file) => (
            <a
              key={file.filename}
              href={getMediaKitFileUrl(file.filename)}
              download={file.filename}
              className={downloadButtonClass}
              aria-label={`Download ${asset.name} as ${file.format}`}
            >
              Download {file.format}
            </a>
          ))}
        </div>
      </div>
    </li>
  );
}

export default function MediaKitPage() {
  return (
    <PageShell>
      <PageHeader
        title="Media Kit"
        subtitle="Official logos for RummerLab, the Physioshark Project, Fenua FINdex, and Professor Jodie Rummer."
      >
        <a
          href={MEDIA_KIT_ZIP_PATH}
          download="rummerlab-media-kit.zip"
          className={buttonClasses('primary')}
        >
          Download all logos (.zip)
        </a>
      </PageHeader>

      <div className="space-y-20">
        {mediaKitBrands.map((brand) => (
          <section key={brand.id} id={brand.id} aria-labelledby={`${brand.id}-heading`} className="scroll-mt-24">
            <div className="mb-6">
              <h2 id={`${brand.id}-heading`} className="text-3xl font-bold text-gray-900 dark:text-white">
                {brand.name}
              </h2>
              <p className="mt-2 max-w-[68ch] text-lg text-muted">
                {brand.description}
                {brand.website && (
                  <>
                    {' '}
                    <a href={brand.website} className={inlineLinkClass}>
                      {brand.website.replace('https://', '')}
                    </a>
                  </>
                )}
              </p>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {brand.assets.map((asset) => (
                <AssetCard key={asset.name} asset={asset} />
              ))}
            </ul>
          </section>
        ))}

        <section aria-labelledby="usage-heading" className="border-t border-gray-200 pt-12 dark:border-gray-800">
          <h2 id="usage-heading" className="text-2xl font-bold text-gray-900 dark:text-white">
            Using the logos
          </h2>
          <ul className="mt-4 max-w-[68ch] list-disc space-y-2 pl-5 text-lg text-muted">
            <li>Use the colour logos on light backgrounds and the white versions on dark backgrounds or photos.</li>
            <li>Please don&apos;t recolour, stretch, or alter the logos.</li>
            <li>
              Prefer SVG for print and web; PNGs have transparent backgrounds. For other formats or questions,{' '}
              <Link href="/contact" className={inlineLinkClass}>
                get in touch
              </Link>
              .
            </li>
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
