import type { Metadata } from 'next';
import { SocialLinksGroup } from '@/components/SocialLinksGroup';
import { PageHeader } from '@/components/layout/PageHeader';
import { PageShell } from '@/components/layout/PageShell';
import { ContactForm } from './ContactForm';

export const metadata: Metadata = {
  title: 'Contact | RummerLab',
  description:
    'Get in touch with Professor Jodie Rummer and the RummerLab marine science team at James Cook University in Townsville, Australia.',
  alternates: { canonical: '/contact' },
};

const linkClass =
  'text-lagoon-700 underline decoration-lagoon-600/30 underline-offset-4 hover:decoration-lagoon-600 dark:text-lagoon-300 dark:decoration-lagoon-300/40';
const labelClass = 'font-semibold text-gray-900 dark:text-white';

export default function ContactPage() {
  return (
    <PageShell>
      <PageHeader title="Get in touch with the RummerLab team" />

      <div className="grid gap-x-20 gap-y-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section aria-labelledby="contact-heading">
          <h2 id="contact-heading" className="text-2xl font-bold text-gray-900 dark:text-white">
            Contact Information
          </h2>
          <dl className="mt-6 space-y-7 text-lg">
            <div>
              <dt className={labelClass}>Email</dt>
              <dd className="mt-1">
                <a href="mailto:jodie.rummer@rummerlab.com" className={linkClass}>
                  jodie.rummer@rummerlab.com
                </a>
              </dd>
            </div>
            <div>
              <dt className={labelClass}>Location</dt>
              <dd className="mt-1 text-muted">
                <a
                  href="https://www.jcu.edu.au/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  James Cook University
                </a>
                <br />
                Townsville, Queensland
                <br />
                Australia
              </dd>
            </div>
            <div>
              <dt className={labelClass}>Follow Us</dt>
              <dd className="mt-3">
                <SocialLinksGroup
                  showAll
                  iconSizeClass="h-6 w-6"
                  className="flex flex-wrap gap-x-5 gap-y-4"
                />
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="message-heading">
          <h2 id="message-heading" className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
            Send us a Message
          </h2>
          <ContactForm />
        </section>
      </div>

      <section className="mt-20" aria-label="Map">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14678292.975656847!2d123.20973833833085!3d-24.992915322526945!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6bd5fa65f3557291%3A0xa7901f3d26c63dba!2sJCU%3A%20James%20Cook%20University%2C%20Australia%2C%20Townsville%2C%20Bebegu%20Yumba%20campus%2C%20Douglas!5e0!3m2!1sen!2sau!4v1707372547375!5m2!1sen!2sau"
          title="James Cook University Townsville Bebegu Yumba campus map"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-[26rem] w-full rounded-xl border-0 sm:h-[32rem]"
        />
      </section>
    </PageShell>
  );
}
