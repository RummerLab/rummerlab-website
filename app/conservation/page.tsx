import type { Metadata } from 'next';
import { TopicPage, TopicSection } from '@/components/research/TopicPage';

export const metadata: Metadata = {
  title: 'Marine Conservation | RummerLab',
  description:
    'Developing evidence-based conservation strategies for coral reefs, shark nurseries, and vulnerable marine ecosystems.',
  alternates: { canonical: '/conservation' },
};

export default function ConservationPage() {
  return (
    <TopicPage
      topic="conservation"
      title="Conservation of Aquatic Species and Ecosystems"
      subtitle="Developing and implementing effective strategies for protecting marine biodiversity and preserving critical aquatic habitats."
      photo={{ src: '/images/gallery/dr-rummer-snorkeling-southern-gbr-grumpy-turtle.jpg', alt: 'Dr. Rummer snorkelling over coral in the southern Great Barrier Reef' }}
      highlightsTitle="Conservation Highlights"
      highlights={[
        {
          title: 'Species Protection',
          text: 'Safeguarding vulnerable marine species',
          photo: { src: '/images/gallery/blacktip-shark-nursery-sampling-french-polynesia-edwards-ingle.jpg', alt: 'Aerial view of sampling at a shark nursery' },
        },
        {
          title: 'Habitat Restoration',
          text: 'Rebuilding damaged marine ecosystems',
          photo: { src: '/images/gallery/epaulette-shark-research-heron-island-gbr-grumpy-turtle.jpg', alt: 'Researcher working with an epaulette shark on the Great Barrier Reef' },
        },
      ]}
      impact={{
          title: 'Conservation Impact',
          text: 'Our conservation efforts contribute to the long-term sustainability of marine ecosystems and the communities that depend on them.',
          photo: { src: '/images/gallery/dr-rummer-shark-release-french-polynesia-vierus.jpg', alt: 'A young blacktip shark swimming away after release' },
        }}
    >
      <TopicSection title="Marine Conservation">
        <p>
          Our conservation research focuses on understanding and protecting marine species and their habitats. We combine field studies, physiological research, and ecological monitoring to develop effective conservation strategies for vulnerable marine ecosystems.
        </p>
        <h3>Conservation Focus Areas</h3>
        <ul>
          <li>Habitat mapping and protection</li>
          <li>Species population monitoring</li>
          <li>Ecosystem restoration techniques</li>
          <li>Sustainable fisheries management</li>
        </ul>
        <h3>Current Initiatives</h3>
        <p>
          We are currently engaged in several conservation projects, including coral reef restoration, shark nursery protection, and developing sustainable fishing practices. Our work combines scientific research with practical conservation measures.
        </p>
      </TopicSection>
      <TopicSection title="Ecosystem Management"
        photo={{ src: '/images/gallery/outer-great-barrier-reef-healthy-corals-rummer.jpg', alt: 'Healthy corals on the outer Great Barrier Reef' }}
     >
        <p>
          Our ecosystem management research focuses on developing and implementing strategies for maintaining healthy marine environments. We work closely with local communities and stakeholders to ensure sustainable use of marine resources while preserving biodiversity.
        </p>
      </TopicSection>
    </TopicPage>
  );
}
