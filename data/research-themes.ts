export interface ResearchTheme {
  title: string;
  description: string;
  href: string;
  photo: {
    src: string;
    alt: string;
    credit: string;
    /** Focal point for tall crops. */
    className?: string;
  };
}

export const RESEARCH_THEMES: ResearchTheme[] = [
  {
    title: 'Environmental Stressors',
    description:
      'Investigating physiological responses of marine life to environmental stressors including temperature, pH, and oxygen levels.',
    href: '/environmental-stressors',
    photo: {
      src: '/images/gallery/blacktip-shark-lab-aquaria-french-polynesia-huertas.jpg',
      alt: 'Two blacktip reef sharks in a blue research tank, seen from above',
      credit: 'Photo: Victor Huertas',
    },
  },
  {
    title: 'Novel Protocols',
    description:
      'Developing innovative in vitro and in vivo protocols to study marine organisms with minimal invasiveness.',
    href: '/in-vivo-protocols',
    photo: {
      src: '/images/gallery/dr-rummer-wheeler-epaulette-shark-ultrasound-grumpy-turtle.jpg',
      alt: 'Two researchers performing an ultrasound on an epaulette shark',
      credit: 'Photo: Grumpy Turtle Films',
    },
  },
  {
    title: 'Climate Change Adaptation',
    description:
      'Studying how marine species adapt to climate change and ocean acidification over time.',
    href: '/climate-change',
    photo: {
      src: '/images/gallery/epaulette-shark-embryo-development-rummerlab.jpg',
      alt: 'Epaulette shark embryo and yolk glowing amber inside its egg case',
      credit: 'Photo: RummerLab',
    },
  },
  {
    title: 'Conservation',
    description:
      'Working to protect and preserve aquatic species and their ecosystems through evidence-based conservation strategies.',
    href: '/conservation',
    photo: {
      src: '/images/gallery/dr-rummer-epaulette-shark-release-laine.jpg',
      alt: 'An epaulette shark being released in clear, shallow water',
      credit: 'Photo: Kristian Laine',
    },
  },
];

/** Every research page, in menu order. */
export const RESEARCH_TOPICS = [
  { href: '/environmental-stressors', title: 'Environmental Stressors' },
  { href: '/future-environments', title: 'Future Environments' },
  { href: '/in-vivo-protocols', title: 'In Vivo Protocols' },
  { href: '/climate-change', title: 'Climate Change' },
  { href: '/conservation', title: 'Conservation' },
] as const;
