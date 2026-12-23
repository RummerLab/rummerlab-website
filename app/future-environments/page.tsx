import type { Metadata } from 'next';
import { TopicPage, TopicSection } from '@/components/research/TopicPage';

export const metadata: Metadata = {
  title: 'Future Environments Research | RummerLab',
  description:
    'Research on marine organisms in future ocean environments, focusing on climate change impacts and adaptation.',
  alternates: { canonical: '/future-environments' },
};

export default function FutureEnvironmentsPage() {
  return (
    <TopicPage
      topic="future-environments"
      title="Future Ocean Environments"
      subtitle="Investigating how marine life will adapt and survive in future ocean conditions shaped by climate change."
      photo={{ src: '/images/gallery/epaulette-shark-reef-flats-heron-island-laine.jpg', alt: 'Epaulette shark among coral on the reef flat at Heron Island' }}
      highlightsTitle="Key Findings"
      highlights={[
        {
          title: 'Adaptation Capacity',
          text: 'Species-specific responses to environmental change',
          photo: { src: '/images/gallery/epaulette-shark-shallow-water-laine.jpg', alt: 'Epaulette shark in shallow water' },
        },
        {
          title: 'Future Predictions',
          text: 'Modeling marine ecosystem responses',
          photo: { src: '/images/gallery/epaulette-shark-embryo-development-rummerlab.jpg', alt: 'Epaulette shark embryo inside its egg case' },
        },
      ]}
      impact={{
          title: 'Conservation Implications',
          text: 'Our findings help inform conservation strategies and policy decisions for protecting marine ecosystems in a changing climate.',
          photo: { src: '/images/gallery/blacktip-shark-school-blue-water-french-polynesia-thiault.jpg', alt: 'Blacktip sharks in deep blue water' },
        }}
    >
      <TopicSection title="Future Ocean Conditions"
        photo={{ src: '/images/gallery/epaulette-shark-coral-habitat-johnny-gaskell.jpg', alt: 'Epaulette shark in its coral habitat' }}
     >
        <p>
          Our research focuses on understanding how marine organisms will respond to future ocean conditions, particularly the combined effects of warming, acidification, and deoxygenation. We use cutting-edge techniques to simulate future ocean environments and study organismal responses across multiple generations.
        </p>
        <h3>Research Focus Areas</h3>
        <ul>
          <li>Transgenerational acclimation to climate change</li>
          <li>Multiple stressor effects on marine organisms</li>
          <li>Adaptation potential in changing environments</li>
        </ul>
        <h3>Current Projects</h3>
        <p>
          We are currently investigating how marine species might adapt to multiple environmental stressors over multiple generations, providing crucial insights for conservation and management strategies.
        </p>
      </TopicSection>
      <TopicSection title="Methodology &amp; Approach"
        photo={{ src: '/images/gallery/dr-rummer-wheeler-shark-measurement-grumpy-turtle.jpg', alt: 'Two researchers measuring an epaulette shark' }}
     >
        <p>
          Our research employs state-of-the-art experimental systems to simulate future ocean conditions, combined with cutting-edge physiological and molecular techniques to understand organismal responses.
        </p>
      </TopicSection>
    </TopicPage>
  );
}
