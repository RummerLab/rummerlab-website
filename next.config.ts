import type { NextConfig } from 'next'
import imageSizes from './data/image-sizes.json'
import { getImageSources } from './lib/image-files'
import { REMOTE_IMAGE_PATTERNS } from './lib/image-hosts'
import { SECURITY_HEADERS } from './lib/security-headers'

const config: NextConfig = {
  images: {
    qualities: [75, 85],
    ...imageSizes,
    // Photos are resized by `prebuild`, not by Vercel, which limits how many it will make.
    // `next dev` has no such limit and keeps Next's own optimizer.
    ...(process.env.NODE_ENV === 'development'
      ? {}
      : { loader: 'custom' as const, loaderFile: './lib/image-loader.ts' }),
    remotePatterns: REMOTE_IMAGE_PATTERNS,
  },
  async redirects() {
    return [
      {
        source: '/media.html',
        destination: '/media',
        permanent: true,
      },
      {
        source: '/publications.html',
        destination: '/publications',
        permanent: true,
      },
      {
        source: '/embed',
        destination: '/collaborators/embed',
        permanent: true,
      },
      {
        source: '/lab',
        destination: '/team',
        permanent: true,
      },
      {
        source: '/rummerlab',
        destination: '/team',
        permanent: true,
      },
      {
        // Renamed so that browsers which had stored a refusal for the old address load it again.
        source: '/images/gallery/grey-reef-sharks-surgeonfish-fakarava-weschke.jpg',
        destination: '/images/gallery/grey-reef-sharks-surgeonfish-fakarava-french-polynesia-weschke.jpg',
        permanent: true,
      },
    ]
  },
  async headers() {
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
    const expiresHeader = oneYearFromNow.toUTCString();
    const isDev = process.env.NODE_ENV === 'development';

    // Long immutable cache can confuse Next dev image disk cache on some setups (paths keyed by max-age).
    const staticImageHeaders = isDev
      ? [
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ]
      : [
          {
            key: 'Cache-Control',
            value:
              'public, max-age=31536000, stale-while-revalidate=86400, immutable',
          },
          { key: 'Expires', value: expiresHeader },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ];

    return [
      {
        source: '/:path*',
        headers: [...SECURITY_HEADERS],
      },
      // One rule per file, so that a missing image is never stored for a year.
      ...getImageSources().map((source) => ({ source, headers: staticImageHeaders })),
    ];
  },
}

export default config
