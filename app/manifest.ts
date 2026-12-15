import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RummerLab - Dr Jodie Rummer's Marine Science Lab",
    short_name: 'RummerLab',
    description:
      'Researching fish physiology, marine conservation, and environmental stressors on the Great Barrier Reef and beyond.',
    start_url: '/',
    display: 'standalone',
    background_color: '#030712',
    theme_color: '#0369a1',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
      {
        src: '/images/rummerlab_logo_transparent.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
