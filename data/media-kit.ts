export const MEDIA_KIT_BASE_PATH = '/media-kit';
export const MEDIA_KIT_ZIP_PATH = `${MEDIA_KIT_BASE_PATH}/rummerlab-media-kit.zip`;

export interface MediaKitFile {
  format: 'SVG' | 'PNG';
  filename: string;
}

export interface MediaKitAsset {
  name: string;
  /** Background the asset is designed for; drives the preview tile. */
  background: 'light' | 'dark';
  previewFilename: string;
  width: number;
  height: number;
  files: MediaKitFile[];
}

export interface MediaKitBrand {
  id: string;
  name: string;
  description: string;
  website?: string;
  assets: MediaKitAsset[];
}

export const mediaKitBrands: MediaKitBrand[] = [
  {
    id: 'rummerlab',
    name: 'RummerLab',
    description: "Professor Jodie Rummer's marine physiology lab at James Cook University.",
    website: 'https://rummerlab.com',
    assets: [
      {
        name: 'RummerLab logo',
        background: 'light',
        previewFilename: 'rummerlab-logo.png',
        width: 2400,
        height: 1127,
        files: [
          { format: 'SVG', filename: 'rummerlab-logo.svg' },
          { format: 'PNG', filename: 'rummerlab-logo.png' },
        ],
      },
      {
        name: 'RummerLab logo (white)',
        background: 'dark',
        previewFilename: 'rummerlab-logo-white.png',
        width: 2400,
        height: 1127,
        files: [
          { format: 'SVG', filename: 'rummerlab-logo-white.svg' },
          { format: 'PNG', filename: 'rummerlab-logo-white.png' },
        ],
      },
    ],
  },
  {
    id: 'physioshark',
    name: 'Physioshark Project',
    description: "Research on newborn and juvenile reef sharks on Mo'orea, French Polynesia.",
    website: 'https://physioshark.org',
    assets: [
      {
        name: 'PhysioShark logo',
        background: 'light',
        previewFilename: 'physioshark-logo.png',
        width: 2074,
        height: 721,
        files: [{ format: 'PNG', filename: 'physioshark-logo.png' }],
      },
      {
        name: 'PhysioShark logo (white)',
        background: 'dark',
        previewFilename: 'physioshark-logo-white.png',
        width: 2918,
        height: 1014,
        files: [{ format: 'PNG', filename: 'physioshark-logo-white.png' }],
      },
      {
        name: 'PhysioShark icon',
        background: 'light',
        previewFilename: 'physioshark-icon.png',
        width: 1600,
        height: 1541,
        files: [
          { format: 'SVG', filename: 'physioshark-icon.svg' },
          { format: 'PNG', filename: 'physioshark-icon.png' },
        ],
      },
      {
        name: 'PhysioShark icon (white)',
        background: 'dark',
        previewFilename: 'physioshark-icon-white.png',
        width: 1600,
        height: 1541,
        files: [
          { format: 'SVG', filename: 'physioshark-icon-white.svg' },
          { format: 'PNG', filename: 'physioshark-icon-white.png' },
        ],
      },
    ],
  },
  {
    id: 'jodie-rummer',
    name: 'Jodie Rummer',
    description: 'Personal mark of Professor Jodie Rummer.',
    website: 'https://jodierummer.com',
    assets: [
      {
        name: 'Jodie Rummer logo',
        background: 'light',
        previewFilename: 'jodie-rummer-logo.png',
        width: 1600,
        height: 1093,
        files: [
          { format: 'SVG', filename: 'jodie-rummer-logo.svg' },
          { format: 'PNG', filename: 'jodie-rummer-logo.png' },
        ],
      },
    ],
  },
];

export function getMediaKitFileUrl(filename: string): string {
  return `${MEDIA_KIT_BASE_PATH}/${filename}`;
}
