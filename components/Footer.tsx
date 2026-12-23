import Link from 'next/link';
import { RummerLabMark } from './RummerLabMark';
import { SocialLinksGroup } from './SocialLinksGroup';
import { NAV_ITEMS, type NavDirectLink, type NavDropdownGroup } from './navbar/nav-config';

const linkClass =
  'text-gray-300 underline-offset-4 transition-colors duration-200 hover:text-white hover:underline';

const groups = NAV_ITEMS.filter((item): item is NavDropdownGroup => item.type === 'dropdown');
const directLinks = NAV_ITEMS.filter((item): item is NavDirectLink => item.type !== 'dropdown');

interface FooterColumnProps {
  title: string;
  links: { href: string; label: string }[];
}

const FooterColumn = ({ title, links }: FooterColumnProps) => (
  <div>
    <h2 className="font-sans text-base font-semibold tracking-normal text-white">{title}</h2>
    <ul className="mt-4 space-y-2.5">
      {links.map((link) => (
        <li key={link.href}>
          <Link href={link.href} className={linkClass}>
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

export default function Footer() {
  return (
    <footer data-surface="dark" className="group/surface bg-gray-950 dark:border-t dark:border-gray-800">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-x-8 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
          <div>
            <Link href="/" aria-label="RummerLab home" className="inline-block rounded-md">
              <RummerLabMark imageClassName="h-20 w-auto brightness-0 invert" />
            </Link>
            <address className="mt-6 text-gray-300 not-italic">
              <a
                href="https://www.jcu.edu.au/"
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                James Cook University
              </a>
              <br />
              Townsville, QLD 4811
              <br />
              Australia
            </address>
            <SocialLinksGroup
              showAll
              iconSizeClass="h-6 w-6"
              className="mt-6 flex max-w-xs flex-wrap gap-x-5 gap-y-4"
            />
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {groups.map((group) => (
              <FooterColumn key={group.label} title={group.label} links={group.items} />
            ))}
            <FooterColumn title="More" links={directLinks} />
          </nav>
        </div>

        <p className="mt-16 border-t border-gray-800 pt-8 text-sm text-gray-400">
          © {new Date().getFullYear()} RummerLab. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
