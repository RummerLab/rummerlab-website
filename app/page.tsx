import type { Metadata } from 'next';
import { AnimatedCollaborators } from '@/components/AnimatedCollaborators';
import SupportOurResearch from '@/components/SupportOurResearch';
import { HomeHero } from '@/components/home/HomeHero';
import { LatestFromLab } from '@/components/home/LatestFromLab';
import { ReefReveal } from '@/components/home/ReefReveal';
import { ResearchThemes } from '@/components/home/ResearchThemes';
import { ArrowLink } from '@/components/layout/ArrowLink';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { HeroParallax, type ParallaxProject } from '@/components/ui/hero-parallax';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const FEATURED_PROJECTS: ParallaxProject[] = [
  {
    title: 'Physioshark Project',
    link: '/physioshark-project',
    thumbnail: '/images/gallery/blacktip-shark-blue-lagoon-french-polynesia-huertas.jpg',
    alt: "Blacktip reef shark on the floor of a bright lagoon, with Mo'orea above the waterline",
    credit: 'Photo: Victor Huertas',
    imageClassName: 'object-[60%_50%]',
  },
  {
    title: 'Epaulette Shark Research',
    link: '/research',
    thumbnail: '/images/gallery/epaulette-shark-coral-habitat-heron-island-laine.jpg',
    alt: 'Epaulette shark curled on white sand beside staghorn coral at Heron Island',
    credit: 'Photo: Kristian Laine',
  },
  {
    title: 'Great Barrier Reef Conservation',
    link: '/conservation',
    thumbnail: '/images/gallery/dr-rummer-snorkeling-southern-gbr-grumpy-turtle.jpg',
    alt: 'Dr. Rummer snorkelling over a field of coral in the southern Great Barrier Reef',
    credit: 'Photo: Grumpy Turtle Films',
  },
  {
    title: 'Climate Change Impact Studies',
    link: '/climate-change',
    thumbnail:
      '/images/gallery/blacktip-shark-temperature-tolerance-research-french-polynesia-vierus.jpg',
    alt: 'Researcher checking a blacktip shark in a blue tank during a temperature tolerance trial',
    credit: 'Photo: Tom Vierus',
  },
];

export default function Home() {
  return (
    // The layout already provides <main>.
    <div className="overflow-x-clip bg-white dark:bg-gray-950">
      <HomeHero />

      <section id="mission" className="scroll-mt-16 pt-24 sm:pt-32">
        <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl dark:text-white">
            Our Mission
          </h2>
          <p className="text-xl leading-relaxed text-gray-800 sm:text-2xl sm:leading-relaxed dark:text-gray-100">
            RummerLab, led by Dr. Jodie Rummer, focuses on researching the physiological processes
            and adaptations of aquatic animals in response to environmental stressors. Our research
            aims to understand how these organisms cope with changing conditions and contribute to
            the conservation of aquatic ecosystems.
          </p>
        </div>

        <div className="mt-20 sm:mt-28">
          <ReefReveal />
        </div>
        <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-3 px-4 pt-8 sm:px-6 md:grid-cols-2 lg:px-8">
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            Protecting our reefs is paramount for ensuring the survival of sharks. The health of
            these ecosystems is intricately linked.
          </p>
          <div>
            <p className="text-lg text-muted">
              Seeing the connection firsthand transforms our understanding and appreciation for
              marine conservation.
            </p>
            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
              Photos: Victor Huertas (shark), Jodie Rummer (reef)
            </p>
          </div>
        </div>
      </section>

      <section className="py-24 sm:py-32" aria-labelledby="research-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="research-heading"
            title="Research Areas"
            action={<ArrowLink href="/research">All research</ArrowLink>}
          >
            <p>
              Our main research focus lies in the ecological, evolutionary, and conservation
              physiology in fishes.
            </p>
          </SectionHeading>
          <ResearchThemes />
        </div>
      </section>

      <section
        className="bg-gray-100 py-24 sm:py-32 dark:bg-gray-900"
        aria-labelledby="projects-heading"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading id="projects-heading" title="Featured Projects">
            <p>
              Explore our groundbreaking research initiatives focused on understanding and
              protecting marine ecosystems
            </p>
          </SectionHeading>
          <HeroParallax projects={FEATURED_PROJECTS} />
        </div>
      </section>

      <LatestFromLab />

      <section
        className="border-t border-gray-200 py-24 dark:border-gray-800"
        aria-labelledby="collaborators-heading"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="collaborators-heading"
            title="Our Collaborators"
            action={<ArrowLink href="/collaborators">See them on the map</ArrowLink>}
          >
            <p>We work with leading researchers and institutions around the world.</p>
          </SectionHeading>
          <AnimatedCollaborators />
        </div>
      </section>

      <SupportOurResearch />
    </div>
  );
}
