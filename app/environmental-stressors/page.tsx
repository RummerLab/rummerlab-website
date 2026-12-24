import type { Metadata } from 'next';
import { TopicPage, TopicSection } from '@/components/research/TopicPage';

export const metadata: Metadata = {
  title: 'Environmental Stressors | RummerLab',
  description:
    'Research on marine animal responses to environmental stressors including temperature, hypoxia, and ocean acidification.',
  alternates: { canonical: '/environmental-stressors' },
};

export default function EnvironmentalStressorsPage() {
  return (
    <TopicPage
      topic="environmental-stressors"
      title="Whole-animal responses to environmental stress"
      subtitle="Understanding how marine organisms respond and adapt to environmental stressors is crucial for predicting and mitigating the impacts of climate change."
      photo={{ src: '/images/gallery/blacktip-shark-aquaria-french-polynesia-huertas.jpg', alt: 'Blacktip reef shark reflected in the surface of a research tank' }}
      highlightsTitle="Research Highlights"
      highlights={[
        {
          title: 'Shark Physiology',
          text: 'Understanding how sharks respond to environmental stressors',
          photo: { src: '/images/gallery/dr-rummer-shark-tagging-pregnant-moore.jpg', alt: 'Tagging a pregnant shark beside the boat' },
        },
        {
          title: 'Ocean Acidification',
          text: 'Effects on marine species adaptation and survival',
          photo: { src: '/images/gallery/epaulette-shark-shallow-habitat-gaskell.jpg', alt: 'Epaulette shark in shallow water' },
        },
      ]}
      impact={{
          title: 'Research Impact',
          text: 'Our research contributes to understanding and protecting marine ecosystems in the face of environmental change.',
          photo: { src: '/images/gallery/grey-reef-sharks-surgeonfish-fakarava-french-polynesia-weschke.jpg', alt: 'Grey reef sharks above a school of surgeonfish' },
        }}
    >
      <TopicSection
        photo={{ src: '/images/gallery/blacktip-shark-temperature-tolerance-research-french-polynesia-vierus.jpg', alt: 'Checking a blacktip shark during a temperature tolerance trial' }}
     >
        <p>
          Early in her research career, Professor Jodie Rummer conducted a rigorous assessment of the physiological responses to decompression stress caused by fishing, injuries resulting from swim bladder overexpansion and gas embolisms. This seminal research has been well cited and is utilized as a model for fisheries management surrounding catch-and-release protocols and conservation organizations worldwide.
        </p>
        <h2>Key Publications</h2>
        <ul>
          <li>
            Rummer J.L. &amp; Bennett W.A. 2005. Physiological effects of swim bladder overexpansion
            and catastrophic decompression on red snapper, <i>Lutjanus campechanus</i>.{' '}
            <a href="https://doi.org/10.1577/T04-235.1" target="_blank" rel="noopener noreferrer">
              doi:10.1577/T04-235.1
            </a>
          </li>
        </ul>
        <h2>Recent Research Focus</h2>
        <p>
          More recently, Professor Rummer has standardized techniques for estimating whole animal resting and maximum metabolic rates during exposure to various types of environmental (temperature, hypoxia, and elevated CO2 to simulate ocean acidification) or exercise-induced stress.
        </p>
      </TopicSection>
      <TopicSection title="Thermal Acclimation Studies"
        photo={{ src: '/images/gallery/dr-rummer-epaulette-shark-measurement-grumpy-turtle.jpg', alt: 'Measuring an epaulette shark' }}
     >
        <p>
          Professor Rummer has also made conclusions as to the temporal scale of thermal acclimation and metabolic performance in coral reef fishes and how this relates to temperature preference, a link crucial to developing management strategies for the conservation of marine biodiversity and the sustainable use of marine fisheries, especially in the advent of climate change.
        </p>
      </TopicSection>
      <TopicSection title="Larval Fish Research"
        photo={{ src: '/images/gallery/epaulette-shark-research-specimen-heron-island-grumpy-turtle.jpg', alt: 'Epaulette shark in a net at Heron Island' }}
     >
        <p>
          While much of her whole-animal work has been done on adult fishes, Professor Rummer has integrated several studies on larval fishes into her program. She recently collaborated with Dr. Shaun Killen to understand the tradeoffs between dominant behaviours and aerobic metabolic scope in larval coral reef damselfish.
        </p>
      </TopicSection>
    </TopicPage>
  );
}
