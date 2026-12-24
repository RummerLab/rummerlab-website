import type { Metadata } from 'next';
import Link from 'next/link';
import { ButtonLink } from '@/components/layout/ButtonLink';
import { PageHeader } from '@/components/layout/PageHeader';
import { PageShell } from '@/components/layout/PageShell';

export const metadata: Metadata = {
  title: 'Join Our Lab | RummerLab',
  description:
    'Opportunities to join the RummerLab team - positions available for graduate students, postdocs, and undergraduate researchers.',
  alternates: { canonical: '/join' },
};

const APPLICATION_FORM_URL = 'https://forms.gle/DDEBnssQk5ZQZgB98';

const POSITIONS = [
  {
    title: 'Graduate Students',
    text: "We are accepting applications for PhD and MSc students interested in fish physiology, evolution, and climate change research. Successful candidates will have the opportunity to develop their own research projects within the lab's broader research themes.",
  },
  {
    title: 'Postdoctoral Fellows',
    text: "We welcome inquiries from potential postdoctoral fellows. We encourage candidates to contact us with their research interests and to explore funding opportunities, such as the Australian Research Council's early career fellowships or, for eligible Canadian applicants, the Canada Postdoctoral Research Award.",
  },
  {
    title: 'Undergraduate Students',
    text: 'We offer research opportunities for undergraduate students through work-study positions, summer research projects, and honors thesis projects. These positions are typically advertised at the beginning of each semester.',
  },
];

const CHECKLIST = [
  'Your current education level',
  'Intended education level when joining the lab',
  "Type of work/position you're interested in",
  'Preferred start date',
  'Expected end date at JCU',
  'CV/resume (PDF format, max 10MB)',
  "Any specific project ideas or additional information you'd like to share",
];

const headingClass = 'text-3xl font-bold text-gray-900 dark:text-white';

export default function JoinPage() {
  return (
    <PageShell>
      <PageHeader
        title="Join Our Lab"
        subtitle="We are always looking for passionate and motivated individuals to join our team."
        photo={{
          src: '/images/gallery/dr-rummer-bouyoucos-blacktip-shark-photography-french-polynesia-vierus.jpg',
          alt: 'Two researchers photographing a young blacktip shark at night beside the lagoon',
          className: 'object-[50%_30%]',
        }}
      >
        <p className="max-w-[60ch] text-lg text-muted">
          Our lab offers a collaborative and supportive environment for researchers interested in
          studying physiological and evolutionary adaptations in fishes.
        </p>
        <div className="pt-3">
          <ButtonLink href={APPLICATION_FORM_URL} target="_blank" rel="noopener noreferrer">
            Apply Now
          </ButtonLink>
        </div>
      </PageHeader>

      <section aria-labelledby="positions-heading">
        <h2 id="positions-heading" className={headingClass}>
          Available Positions
        </h2>
        <ul className="mt-8 divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800">
          {POSITIONS.map((position) => (
            <li
              key={position.title}
              className="grid gap-x-16 gap-y-3 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
            >
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{position.title}</h3>
              <p className="max-w-[68ch] text-lg text-muted">{position.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20" aria-labelledby="apply-heading">
        <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <h2 id="apply-heading" className={headingClass}>
            How to Apply
          </h2>
          <div>
            <div className="prose prose-lg max-w-[68ch] dark:prose-invert">
              <p>
                To apply for a position in our lab, please complete our online application form.
                Before starting, please have the following information ready:
              </p>
              <ul>
                {CHECKLIST.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <ButtonLink
              href={APPLICATION_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8"
            >
              Complete the Application Form
            </ButtonLink>
          </div>
        </div>
      </section>

      <div className="mt-20 grid gap-x-16 gap-y-12 border-t border-gray-200 pt-14 lg:grid-cols-2 dark:border-gray-800">
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Our Lab Environment</h2>
          <p className="mt-4 text-lg text-muted">
            We are committed to fostering an inclusive, supportive, and collaborative research
            environment. Our team values diversity and welcomes applications from members of
            underrepresented groups in science. We provide mentorship and professional development
            opportunities to help our team members achieve their career goals.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Questions?</h2>
          <p className="mt-4 text-lg text-muted">
            If you have any questions about joining our lab or would like to discuss potential
            opportunities, please don&apos;t hesitate to{' '}
            <Link
              href="/contact"
              className="text-lagoon-700 underline underline-offset-4 dark:text-lagoon-300"
            >
              contact us
            </Link>
            .
          </p>
        </section>
      </div>
    </PageShell>
  );
}
