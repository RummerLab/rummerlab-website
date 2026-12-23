import type { Metadata } from 'next';
import { ButtonLink } from '@/components/layout/ButtonLink';
import { PageHeader } from '@/components/layout/PageHeader';
import { PageShell } from '@/components/layout/PageShell';
import { PhotoFigure } from '@/components/layout/PhotoFigure';

export const metadata: Metadata = {
  title: 'Physioshark Project | RummerLab',
  description:
    'The Physioshark Project - Conservation physiology research on shark nurseries in Moorea, French Polynesia',
  alternates: { canonical: '/physioshark-project' },
};

export default function Physioshark() {
  return (
    <PageShell>
      <PageHeader
        title="The Physioshark Project"
        subtitle="Conservation physiology research on shark nurseries in Mo'orea, French Polynesia"
        logoSrc="https://physioshark.org/images/logo-physioshark-project.png"
        logoAlt="Physioshark Project Logo"
        photo={{
          src: '/images/gallery/blacktip-reef-shark-nursery-habitat-french-polynesia-huertas.jpg',
          alt: 'Shallow coral reef below green mountains in French Polynesia, habitat for young blacktip reef sharks',
          className: 'object-[50%_60%]',
        }}
      />

      <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]">
        <div>
          <div className="prose prose-lg max-w-[68ch] dark:prose-invert">
            <p>
              In collaboration with the{' '}
              <a href="https://www.instagram.com/rummerlab/" target="_blank" rel="noopener noreferrer">
                RummerLab
              </a>{' '}
              and the{' '}
              <a href="http://www.criobe.pf/" target="_blank" rel="noopener noreferrer">
                Centre de Recherches Insulaires et Observatoire de l&apos;Environnement (CRIOBE)
              </a>
              , the{' '}
              <a href="https://www.physioshark.org/" target="_blank" rel="noopener noreferrer">
                Physioshark Project
              </a>{' '}
              was conceived in 2013.
            </p>
            <p>
              We work on Mo&apos;orea, French Polynesia, in collaboration with{' '}
              <a href="https://www.science4reefs-cnrs.com/" target="_blank" rel="noopener noreferrer">
                science4reefs
              </a>
              , where we have identified 11 potential shark nurseries. Here, mother sharks give birth to
              blacktip reef and sicklefin lemon sharks during the months of October - February every year.
              During these months, we perform surveys and studies in the field, largely conservation
              physiology based.
            </p>
            <p>
              Our overall aim with{' '}
              <a href="https://www.physioshark.org/" target="_blank" rel="noopener noreferrer">
                Physioshark
              </a>{' '}
              is to understand how newborn sharks are currently coping and how they will, in the future,
              cope with climate change and other human-induced stressors. French Polynesia is the{' '}
              <a
                href="https://www.pewtrusts.org/-/media/assets/2018/02/shark_sanctuaries_2018_issuebrief.pdf"
                target="_blank"
                rel="noopener noreferrer"
              >
                largest shark sanctuary in the world
              </a>
              , as of 2019, and Mo&apos;orea, French Polynesia is really the perfect site to do
              conservation-minded research.
            </p>
          </div>
          <div className="mt-10 flex flex-wrap gap-4">
            <ButtonLink href="https://www.physioshark.org/" target="_blank" rel="noopener noreferrer">
              Visit Physioshark.org
            </ButtonLink>
            <ButtonLink
              href="https://www.instagram.com/physioshark/"
              variant="secondary"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </ButtonLink>
          </div>
        </div>
        <PhotoFigure
          src="/images/gallery/baby-blacktip-shark-degraded-coral-french-polynesia-vierus.jpg"
          alt="Newborn blacktip reef shark swimming over degraded coral"
          sizes="(min-width: 1280px) 440px, (min-width: 1024px) 35vw, 100vw"
          frameClassName="lg:aspect-4/5"
        />
      </div>

      <section className="mt-20" aria-label="Shark nurseries around Mo'orea">
        <iframe
                              src="https://umap.openstreetmap.fr/en/map/shark-nurseries-on-moorea-island-french-polynesia_295561?scaleControl=false&amp;miniMap=false&amp;scrollWheelZoom=true&amp;zoomControl=false&amp;allowEdit=false&amp;moreControl=false&amp;searchControl=false&amp;tilelayersControl=false&amp;embedControl=false&amp;datalayersControl=false&amp;onLoadPanel=undefined&amp;captionBar=false&amp;fullscreenControl=false&amp;locateControl=false&amp;measureControl=false&amp;editinosmControl=false"
          className="h-[28rem] w-full rounded-xl border-0 sm:h-[34rem]"
          loading="lazy"
          title="Shark nurseries on Mo'orea Island map"
        />
      </section>
    </PageShell>
  );
}
