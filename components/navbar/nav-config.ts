import { RESEARCH_TOPICS } from '@/data/research-themes';

export interface NavDropdownItem {
  href: string;
  label: string;
}

export interface NavDropdownGroup {
  label: string;
  type: 'dropdown';
  items: NavDropdownItem[];
}

export interface NavDirectLink {
  href: string;
  label: string;
  type?: undefined;
}

export type NavItem = NavDropdownGroup | NavDirectLink;

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Research',
    type: 'dropdown',
    items: [
      { href: '/research', label: 'Overview' },
      ...RESEARCH_TOPICS.map((topic) => ({ href: topic.href, label: topic.title })),
      { href: '/donations', label: 'Donations' },
    ],
  },
  {
    label: 'About',
    type: 'dropdown',
    items: [
      { href: '/about', label: 'About the Lab' },
      { href: '/team', label: 'Team' },
      { href: '/collaborators', label: 'Collaborators' },
      { href: '/join', label: 'Join Us' },
    ],
  },
  { href: '/publications', label: 'Publications' },
  {
    label: 'Media',
    type: 'dropdown',
    items: [
      { href: '/media', label: 'Media Coverage' },
      { href: '/podcast', label: 'Podcast' },
      { href: '/blog', label: 'Blog' },
      { href: '/gallery', label: 'Gallery' },
      { href: '/media-kit', label: 'Media Kit' },
    ],
  },
  { href: '/physioshark-project', label: 'Physioshark' },
  { href: '/contact', label: 'Contact' },
];

export function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getSubmenuId(label: string): string {
  return `nav-submenu-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}
