import Image from 'next/image';
import ScrollDownArrow from '@/components/ScrollDownArrow';
import { ButtonLink } from '@/components/layout/ButtonLink';
import { PlanktonCore } from '@/components/ui/plankton';

export function HomeHero() {
  return (
    // Pulled up under the fixed header. Height uses svh, which does not change while
    // scrolling on phones, so the plankton canvas is not re-seeded mid-scroll.
    <section className="relative -mt-16 h-[94svh] min-h-[36rem] w-full overflow-hidden bg-gray-950">
      <div data-hero-sentinel className="absolute top-0 left-0 h-24 w-px" aria-hidden="true" />

      <Image
        src="/images/gallery/grey-reef-sharks-surgeonfish-fakarava-french-polynesia-weschke.jpg"
        alt="Grey reef sharks cruising above a dense school of surgeonfish in Fakarava, French Polynesia"
        fill
        preload
        quality={85}
        className="object-cover object-[50%_40%]"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-linear-to-t from-gray-950 via-gray-950/40 via-50% to-gray-950/25" />

      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <h1 className="text-[clamp(2.5rem,13vw,9rem)] leading-[0.9] font-bold text-white [font-stretch:118%]">
          RummerLab
        </h1>
        <div className="mt-6 flex flex-col gap-8 lg:mt-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-[26ch] text-xl text-white sm:max-w-[34ch] sm:text-2xl lg:text-3xl lg:leading-snug">
            Pioneering research on marine life adaptation in changing environments
          </p>
          <div className="flex flex-wrap gap-3 sm:gap-4">
            <ButtonLink href="/research" variant="white">
              Our Research
            </ButtonLink>
            <ButtonLink href="/join" variant="outline-white">
              Join Our Team
            </ButtonLink>
          </div>
        </div>
      </div>

      {/* In front of the title, so the plankton drifts past the letters. */}
      <div className="pointer-events-none absolute inset-0">
        <PlanktonCore
          id="planktonFullpage"
          background="transparent"
          minSize={0.6}
          maxSize={1.4}
          particleDensity={70}
          className="w-full h-full"
          particleColor="#88CCFF"
          interactionRadius={150}
          repulsionStrength={1.2}
        />
      </div>

      <ScrollDownArrow />
      <p className="absolute top-20 right-4 text-xs text-white/70 sm:right-6 lg:right-8">
        Photo: Emma Weschke
      </p>
    </section>
  );
}
