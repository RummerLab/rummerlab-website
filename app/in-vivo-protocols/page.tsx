import type { Metadata } from 'next';
import { TopicPage, TopicSection } from '@/components/research/TopicPage';

export const metadata: Metadata = {
  title: 'In Vivo Research Protocols | RummerLab',
  description:
    'Advanced research protocols for studying marine organisms in their natural environment and laboratory settings.',
  alternates: { canonical: '/in-vivo-protocols' },
};

export default function InVivoProtocolsPage() {
  return (
    <TopicPage
      topic="in-vivo-protocols"
      title="In Vivo Research Protocols"
      subtitle="Advanced methodologies for studying marine organisms in their natural environment and controlled laboratory settings."
      photo={{ src: '/images/gallery/dr-rummer-wheeler-epaulette-shark-ultrasound-grumpy-turtle.jpg', alt: 'Two researchers performing an ultrasound on an epaulette shark', className: 'object-[50%_35%]' }}
      highlightsTitle="Protocol Highlights"
      highlights={[
        {
          title: 'Feeding Protocols',
          text: 'Advanced techniques for studying marine life',
          photo: { src: '/images/gallery/juvenile-epaulette-shark-feeding-session-gervais.jpg', alt: 'Juvenile epaulette shark during a feeding session' },
        },
        {
          title: 'Early Stage Research',
          text: 'Controlled environment research protocols',
          photo: { src: '/images/gallery/epaulette-shark-eggs-early-stages-rummerlab.jpg', alt: 'Epaulette shark egg cases in a tray' },
        },
      ]}
      impact={{
          title: 'Research Preparation',
          text: 'Our protocols contribute to advancing marine science while ensuring sustainable and ethical research practices.',
          photo: { src: '/images/gallery/dr-rummer-diving-preparation-heron-island-gbr-grumpy-turtle.jpg', alt: 'Dr. Rummer preparing for a dive at Heron Island' },
        }}
    >
      <TopicSection title="In Vivo Studies"
        photo={{ src: '/images/gallery/dr-rummer-epaulette-shark-release-laine.jpg', alt: 'An epaulette shark being released in clear, shallow water' }}
     >
        <p>
          Our in vivo research protocols focus on understanding physiological responses of marine organisms in their natural environment. We employ cutting-edge techniques and technologies to study animal behavior, physiology, and adaptation mechanisms while minimizing environmental impact.
        </p>
        <h3>Research Methodologies</h3>
        <ul>
          <li>Non-invasive physiological monitoring</li>
          <li>Environmental stress response studies</li>
          <li>Behavioral analysis in natural habitats</li>
        </ul>
        <h3>Protocol Development</h3>
        <p>
          We continuously develop and refine our research protocols to ensure the highest standards of scientific rigor while maintaining ethical considerations and animal welfare.
        </p>
      </TopicSection>
      <TopicSection title="Field Applications"
        photo={{ src: '/images/gallery/epaulette-shark-swimming-reef-flats-kristian-laine.jpg', alt: 'Epaulette shark moving across a reef flat' }}
     >
        <p>
          Our field protocols are designed to capture real-world data while minimizing disturbance to marine ecosystems. We utilize advanced telemetry and monitoring systems to track animal behavior and physiological responses in their natural habitat.
        </p>
      </TopicSection>
      <TopicSection title="Pre-release Examination"
        photo={{ src: '/images/gallery/dr-rummer-epaulette-shark-pre-release-heron-island-laine.jpg', alt: 'Dr. Rummer checking an epaulette shark before release at Heron Island' }}
     >
        <p>
          Our pre-release examination protocols are designed to ensure the health and well-being of marine organisms before their release back into the wild.
        </p>
      </TopicSection>
    </TopicPage>
  );
}
