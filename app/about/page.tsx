import type { Metadata } from 'next';
import { ArrowLink } from '@/components/layout/ArrowLink';
import { ButtonLink } from '@/components/layout/ButtonLink';
import { PageHeader } from '@/components/layout/PageHeader';
import { PageShell } from '@/components/layout/PageShell';
import { PhotoFigure } from '@/components/layout/PhotoFigure';
import { SectionHeading } from '@/components/layout/SectionHeading';

export const metadata: Metadata = {
  title: 'About | RummerLab',
  description:
    'Learn about RummerLab — Dr. Jodie Rummer\'s marine science laboratory at James Cook University, pioneering research in fish physiology, shark biology, and climate change impacts on ocean ecosystems.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'About RummerLab',
    description:
      'Discover the story of RummerLab, our mission, and how we study the physiological responses of marine life to a changing ocean.',
    images: [{ url: '/images/gallery/sea-eagle-catch-rummer.jpg' }],
  },
};

const VALUES = [
  {
    title: 'Curiosity-Driven Science',
    description:
      'We ask fundamental questions about how fish and other aquatic animals work — at the cellular level and across entire ecosystems — and let the biology guide us.',
  },
  {
    title: 'Conservation Impact',
    description:
      'Every experiment is motivated by a desire to protect the oceans. Our findings feed directly into management and policy decisions for threatened species and habitats.',
  },
  {
    title: 'Inclusive Research Culture',
    description:
      'We foster a collaborative, inclusive environment where students, postdocs, and visiting scientists from around the world are empowered to do their best work.',
  },
  {
    title: 'Open & Reproducible',
    description:
      'We are committed to rigorous, transparent science — sharing data, protocols, and findings openly so the wider community can build on our work.',
  },
];

const RESEARCH_HIGHLIGHTS = [
  {
    title: 'Shark Physiology',
    description:
      'From embryos in egg cases on the seafloor to free-swimming reef sharks in French Polynesia, we study how sharks cope with warming, acidifying oceans — and what that means for their survival.',
    link: '/physioshark-project',
    linkLabel: 'Physioshark Project',
    image: '/images/gallery/blacktip-reef-shark-nursery-habitat-french-polynesia-huertas.jpg',
    imageAlt: 'Shallow coral reef below green mountains, shark nursery habitat in French Polynesia',
  },
  {
    title: 'Climate Change & Fish Physiology',
    description:
      'Rising temperatures and ocean acidification are not abstract threats — they alter blood chemistry, gill function, and behaviour in ways that can determine whether a fish lives or dies. We quantify these effects across hundreds of species.',
    link: '/climate-change',
    linkLabel: 'Climate Change Research',
    image: '/images/gallery/outer-great-barrier-reef-healthy-corals-rummer.jpg',
    imageAlt: 'Healthy coral formations on the outer Great Barrier Reef',
  },
  {
    title: 'Great Barrier Reef Conservation',
    description:
      'The Great Barrier Reef is our field laboratory and our responsibility. We monitor fish populations, test restoration approaches, and communicate findings to reef managers and the public.',
    link: '/conservation',
    linkLabel: 'Conservation',
    image: '/images/gallery/healthy-reef-great-barrier-reef-rummer.jpg',
    imageAlt: 'A healthy section of the Great Barrier Reef',
  },
];

export default function AboutPage() {
  return (
    <PageShell>
      <PageHeader
        title="Decoding Life in a Changing Ocean"
        subtitle="Dr. Jodie Rummer's lab at James Cook University, exploring the physiology of marine animals from the Great Barrier Reef to the open sea."
        photo={{
          src: '/images/gallery/sea-eagle-catch-rummer.jpg',
          alt: 'A sea eagle diving to catch a fish over calm ocean water',
          credit: 'Photo: Australian Geographic',
        }}
      />

      <section
        className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,7fr)]"
        aria-labelledby="who-heading"
      >
        <h2 id="who-heading" className="text-3xl font-bold text-gray-900 sm:text-4xl dark:text-white">
          Who We Are
        </h2>
        <div className="prose prose-xl max-w-[65ch] dark:prose-invert prose-p:first:mt-0">
            <p>
              RummerLab is a marine science research group led by{' '}
              <strong>Professor Jodie Rummer</strong> at the{' '}
              <strong>
                ARC Centre of Excellence for Coral Reef Studies, James Cook University
              </strong>
              , Townsville, Australia. Our team spans PhD students, postdoctoral researchers,
              honours students, and international collaborators united by a shared fascination
              with how aquatic animals function — and how they might (or might not) cope with
              the rapid environmental changes underway in today&apos;s oceans.
            </p>
            <p>
              Jodie&apos;s path to the tropics began with a deep curiosity about fish blood. Her
              doctoral work uncovered a remarkable oxygen-transport mechanism in trout — a
              discovery that set the tone for a career defined by elegant physiology and urgent
              conservation questions. From high-altitude Andean rivers to the warm shallows of
              French Polynesia and the iconic reefs of the Coral Sea, she has spent decades
              eavesdropping on the biochemical conversations inside living fish.
            </p>
            <p>
              Today, RummerLab investigates everything from the molecular machinery of gill
              function to the population-level consequences of ocean warming. We are particularly
              known for our work on{' '}
              <strong>elasmobranch (shark and ray) physiology</strong>,
              coral reef fish responses to{' '}
              <strong>climate change and ocean acidification</strong>, and
              the development of{' '}
              <strong>
                minimally invasive in-vivo and in-vitro protocols
              </strong>{' '}
              for studying live animals in the field.
            </p>
        </div>
      </section>

      <section className="mt-28" aria-labelledby="study-heading">
        <SectionHeading id="study-heading" title="What We Study">
          <p>
            Our research threads together physiology, ecology, and conservation across three
            interconnected themes.
          </p>
        </SectionHeading>
        <ul className="grid gap-x-8 gap-y-14 lg:grid-cols-3">
          {RESEARCH_HIGHLIGHTS.map((item) => (
            <li key={item.title}>
              <PhotoFigure
                src={item.image}
                alt={item.imageAlt}
                frameClassName="aspect-4/3"
                sizes="(min-width: 1280px) 384px, (min-width: 1024px) 31vw, 100vw"
              />
              <h3 className="mt-5 text-xl font-bold text-gray-900 dark:text-white">{item.title}</h3>
              <p className="mt-3 text-muted">{item.description}</p>
              <ArrowLink href={item.link} className="mt-5">
                {item.linkLabel}
              </ArrowLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-28" aria-labelledby="values-heading">
        <SectionHeading id="values-heading" title="Our Values" />
        <dl className="grid gap-x-16 md:grid-cols-2">
          {VALUES.map((value) => (
            <div key={value.title} className="border-t border-gray-200 py-8 dark:border-gray-800">
              <dt className="font-display text-xl font-bold text-gray-900 dark:text-white">
                {value.title}
              </dt>
              <dd className="mt-3 max-w-[60ch] text-lg text-muted">{value.description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-16 border-t border-gray-200 pt-16 dark:border-gray-800">
        <SectionHeading title="Explore Our World" className="mb-8">
          <p>Dive deeper into our science, meet the team, or find out how you can get involved.</p>
        </SectionHeading>
        <div className="flex flex-wrap gap-4">
          <ButtonLink href="/research">Our Research</ButtonLink>
          <ButtonLink href="/team" variant="secondary">
            Meet the Team
          </ButtonLink>
          <ButtonLink href="/join" variant="secondary">
            Join Us
          </ButtonLink>
        </div>
      </section>
    </PageShell>
  );
}
