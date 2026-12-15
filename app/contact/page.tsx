import type { Metadata } from 'next';
import { FaInstagram, FaYoutube, FaEnvelope, FaMapMarkerAlt, FaFacebook } from 'react-icons/fa';
import { SiBluesky } from 'react-icons/si';
import { PageShell } from '@/components/layout/PageShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { ContentCard } from '@/components/layout/ContentCard';
import { ContactForm } from './ContactForm';

export const metadata: Metadata = {
  title: 'Contact | RummerLab',
  description:
    'Get in touch with Professor Jodie Rummer and the RummerLab marine science team at James Cook University in Townsville, Australia.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <PageShell narrow>
      <PageHeader title="Get in touch with the RummerLab team" />

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <ContentCard reveal>
          <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-gray-100">
            Contact Information
          </h2>

          <div className="space-y-6">
            {/* Email */}
            <div className="flex items-start space-x-4">
              <FaEnvelope
                className="mt-1 h-6 w-6 shrink-0 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              <div>
                <h3 className="font-medium text-gray-900 dark:text-gray-100">Email</h3>
                <a
                  href="mailto:jodie.rummer@rummerlab.com"
                  className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  jodie.rummer@rummerlab.com
                </a>
              </div>
            </div>

            {/* Location */}
            <div className="flex items-start space-x-4">
              <FaMapMarkerAlt
                className="mt-1 h-6 w-6 shrink-0 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              <div>
                <h3 className="font-medium text-gray-900 dark:text-gray-100">Location</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  <a
                    href="https://www.jcu.edu.au/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    James Cook University
                  </a>
                  <br />
                  Townsville, Queensland
                  <br />
                  Australia
                </p>
              </div>
            </div>

            {/* Social Media */}
            <div>
              <h3 className="mb-3 font-medium text-gray-900 dark:text-gray-100">Follow Us</h3>
              <div className="flex space-x-4">
                <a
                  href="https://bsky.app/profile/physiologyfish.bsky.social/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-3 text-gray-700 hover:text-blue-500 dark:text-gray-300 dark:hover:text-blue-400"
                  aria-label="Follow us on Bluesky"
                  title="Follow us on Bluesky"
                >
                  <SiBluesky className="h-6 w-6" aria-hidden="true" />
                </a>
                <a
                  href="https://www.instagram.com/rummerlab/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-500 transition-colors hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400"
                  aria-label="Follow us on Instagram"
                  title="Follow us on Instagram"
                >
                  <FaInstagram className="h-6 w-6" aria-hidden="true" />
                </a>
                <a
                  href="https://www.facebook.com/rummerlab"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-500 transition-colors hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400"
                  aria-label="Follow us on Facebook"
                  title="Follow us on Facebook"
                >
                  <FaFacebook className="h-6 w-6" aria-hidden="true" />
                </a>
                <a
                  href="https://www.youtube.com/@Physioshark"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-500 transition-colors hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400"
                  aria-label="Follow us on YouTube"
                  title="Subscribe to our YouTube channel"
                >
                  <FaYoutube className="h-6 w-6" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </ContentCard>

        <ContentCard reveal>
          <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-gray-100">
            Send us a Message
          </h2>
          <ContactForm />
        </ContentCard>
      </div>

      <ContentCard reveal className="mt-12">
        <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-gray-100">Location</h2>
        <div className="aspect-video w-full overflow-hidden rounded-lg">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14678292.975656847!2d123.20973833833085!3d-24.992915322526945!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6bd5fa65f3557291%3A0xa7901f3d26c63dba!2sJCU%3A%20James%20Cook%20University%2C%20Australia%2C%20Townsville%2C%20Bebegu%20Yumba%20campus%2C%20Douglas!5e0!3m2!1sen!2sau!4v1707372547375!5m2!1sen!2sau"
            title="James Cook University Townsville Bebegu Yumba campus map"
            width="100%"
            height="450"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full rounded-lg border-0"
          />
        </div>
      </ContentCard>
    </PageShell>
  );
}
