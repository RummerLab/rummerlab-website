import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PageShell } from '@/components/layout/PageShell';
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
  'inline-flex items-center justify-center rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-white dark:hover:bg-white/10';

function AssetCard({ asset }: { asset: MediaKitAsset }) {
  return (
    <li className="view-reveal overflow-hidden rounded-xl border border-gray-200/60 bg-surface-elevated shadow-lg dark:border-gray-800/60">
      <div
        className={cn(
          'relative h-48 border-b border-gray-200/60 dark:border-gray-800/60',
          asset.background === 'dark' ? 'bg-[#0b2a44]' : 'bg-white',
        )}
      >
        <Image
          src={getMediaKitFileUrl(asset.previewFilename)}
          alt={`${asset.name} preview`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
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
          className="inline-flex items-center justify-center rounded-lg bg-blue-600/90 px-8 py-3 font-medium text-white shadow-lg transition-all duration-200 hover:bg-blue-600 hover:shadow-blue-500/30"
        >
          Download all logos (.zip)
        </a>
      </PageHeader>

      <div className="mx-auto max-w-5xl space-y-16">
        {mediaKitBrands.map((brand) => (
          <section key={brand.id} id={brand.id} aria-labelledby={`${brand.id}-heading`} className="scroll-mt-24">
            <div className="mb-6">
              <h2 id={`${brand.id}-heading`} className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {brand.name}
              </h2>
              <p className="mt-1 text-muted">
                {brand.description}
                {brand.website && (
                  <>
                    {' '}
                    <a href={brand.website} className="link-underline text-blue-600 dark:text-blue-400">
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

        <section aria-labelledby="usage-heading" className="rounded-xl border border-gray-200/60 p-6 dark:border-gray-800/60">
          <h2 id="usage-heading" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Using the logos
          </h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-muted">
            <li>Use the colour logos on light backgrounds and the white versions on dark backgrounds or photos.</li>
            <li>Please don&apos;t recolour, stretch, or alter the logos.</li>
            <li>
              Prefer SVG for print and web; PNGs have transparent backgrounds. For other formats or questions,{' '}
              <Link href="/contact" className="link-underline text-blue-600 dark:text-blue-400">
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
