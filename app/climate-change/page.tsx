import type { Metadata } from 'next';
import { TopicPage, TopicSection } from '@/components/research/TopicPage';

export const metadata: Metadata = {
  title: 'Climate Change Adaptation | RummerLab',
  description:
    'Investigating how marine organisms respond and adapt to ocean warming, ocean acidification, and changing reef environments.',
  alternates: { canonical: '/climate-change' },
};

export default function ClimateChangePage() {
  return (
    <TopicPage
      topic="climate-change"
      title="Adaptations to Climate Change and Ocean Acidification"
      subtitle="Understanding how marine organisms adapt to changing ocean conditions and developing strategies to enhance their resilience."
      photo={{ src: '/images/gallery/healthy-coral-seascape-outer-gbr-rummer.jpg', alt: 'Coral reef ecosystem under study' }}
      highlightsTitle="Research Highlights"
      highlights={[
        {
          title: 'Thermal Tolerance',
          text: "Understanding species' capacity to cope with warming oceans",
          photo: { src: '/images/gallery/epaulette-shark-tail-heron-island-laine.jpg', alt: 'Epaulette shark among corals at Heron Island' },
        },
        {
          title: 'pH Adaptation',
          text: 'Studying responses to ocean acidification',
          photo: { src: '/images/gallery/blacktip-shark-aquaria-french-polynesia-huertas.jpg', alt: 'Blacktip reef shark in a research tank' },
        },
      ]}
      impact={{
          title: 'Research Impact',
          text: 'Our research informs conservation strategies and policy decisions for protecting marine ecosystems in a changing climate.',
          photo: { src: '/images/gallery/dr-rummer-epaulette-shark-release-post-research-grumpy-turtle.jpg', alt: 'Dr. Rummer releasing an epaulette shark on the reef flat' },
        }}
    >
      <TopicSection title="Climate Change Adaptation">
        <p>
          Our research investigates how marine organisms respond and adapt to climate change stressors, particularly ocean warming and acidification. We focus on understanding the mechanisms that enable species to cope with environmental changes and identifying populations with enhanced resilience.
        </p>
        <h3>Key Research Areas</h3>
        <ul>
          <li>Physiological responses to elevated temperature and CO2</li>
          <li>Transgenerational adaptation mechanisms</li>
          <li>Population resilience and vulnerability assessment</li>
          <li>Behavioral adaptations to environmental change</li>
        </ul>
        <h3>Current Projects</h3>
        <p>
          Our ongoing research includes long-term studies of coral reef fish populations, investigating their capacity for thermal acclimation and adaptation to ocean acidification. We use cutting-edge techniques to measure physiological performance and genetic adaptation across generations.
        </p>
      </TopicSection>
      <TopicSection title="Ocean Acidification Research"
        photo={{ src: '/images/gallery/dr-rummer-epaulette-shark-release-post-experiment-grumpy-turtle.jpg', alt: 'Releasing an epaulette shark after an experiment' }}
     >
        <p>
          Our ocean acidification research examines how changes in seawater chemistry affect marine organisms at multiple levels of biological organization. We study impacts on development, physiology, and behavior, while also investigating potential adaptation mechanisms.
        </p>
      </TopicSection>
    </TopicPage>
  );
}
