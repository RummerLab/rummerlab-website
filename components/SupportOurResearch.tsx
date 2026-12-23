import Image from 'next/image';
import { DonateLinks } from '@/components/DonateLinks';
import { PlanktonCore } from '@/components/ui/plankton';

/** Closing band: a blacktip shark in open water, with the hero's plankton drifting past. */
export default function SupportOurResearch() {
  return (
    <section className="relative overflow-hidden bg-gray-950">
      {/* The photo has a pure black background, so `lighten` leaves only the shark. */}
      <div className="absolute inset-x-0 top-0 h-72 sm:h-96 lg:inset-y-0 lg:right-0 lg:left-auto lg:h-auto lg:w-[62%]">
        <Image
          src="/images/gallery/blacktip-shark-black-background-french-polynesia-huertas.jpg"
          alt="Blacktip reef shark against a black background"
          fill
          quality={85}
          sizes="(min-width: 1024px) 62vw, 100vw"
          className="object-cover mix-blend-lighten"
        />
      </div>

      <div className="absolute inset-0">
        <PlanktonCore
          id="planktonSupport"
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

      <div className="relative mx-auto max-w-7xl px-4 pt-72 pb-24 sm:px-6 sm:pt-96 lg:px-8 lg:py-40">
        <div className="max-w-xl">
          <h2 className="text-4xl font-bold text-white sm:text-5xl">Support Our Research</h2>
          <p className="mt-6 text-xl text-gray-200">
            Help us protect marine ecosystems by supporting our &quot;Baby Sharks in a Changing
            World&quot; project.
          </p>
          <p className="mt-4 text-gray-300">
            To support our research, JCU has established dedicated donation pages:
          </p>
          <DonateLinks className="mt-8" />
        </div>
        <p className="mt-16 text-sm text-gray-400 lg:absolute lg:right-8 lg:bottom-6 lg:mt-0">
          Photo: Victor Huertas
        </p>
      </div>
    </section>
  );
}
