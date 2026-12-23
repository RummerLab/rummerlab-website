import Image from 'next/image';
import type { ReactElement } from 'react';
import type { IconType } from 'react-icons';
import { FaFacebook, FaInstagram, FaYoutube } from 'react-icons/fa';
import { SiBluesky, SiGooglescholar, SiResearchgate } from 'react-icons/si';
import { SocialIconLink, socialLogoImageClassName } from './SocialIconLink';

interface LogoSocialLink {
  href: string;
  ariaLabel: string;
  title: string;
  isLogo: true;
  footerOnly?: boolean;
  renderIcon: (sizeClass: string) => ReactElement;
}

interface BrandSocialLink {
  href: string;
  ariaLabel: string;
  title: string;
  isLogo?: false;
  footerOnly?: boolean;
  hoverColorClass: string;
  icon: IconType;
}

type SocialLink = LogoSocialLink | BrandSocialLink;

const SOCIAL_LINKS: SocialLink[] = [
  {
    href: 'https://jodierummer.com',
    ariaLabel: "Visit Jodie Rummer's website",
    title: "Visit Jodie Rummer's website",
    isLogo: true,
    renderIcon: (sizeClass: string) => (
      <span className={`relative block ${sizeClass}`}>
        <Image
          src="https://jodierummer.com/favicon.png"
          alt=""
          fill
          className={socialLogoImageClassName}
          sizes="24px"
          unoptimized
        />
      </span>
    ),
  },
  {
    href: 'https://physioshark.org',
    ariaLabel: 'Visit Physioshark website',
    title: 'Visit Physioshark Project website',
    isLogo: true,
    renderIcon: (sizeClass: string) => (
      <span className={`relative block ${sizeClass}`}>
        <Image
          src="https://physioshark.org/Physioshark_icon.svg"
          alt=""
          fill
          className={socialLogoImageClassName}
          sizes="24px"
          unoptimized
        />
      </span>
    ),
  },
  {
    href: 'https://fenuafindex.com',
    ariaLabel: 'Visit Fenua FINdex',
    title: 'Visit Fenua FINdex',
    isLogo: true,
    renderIcon: (sizeClass: string) => (
      <span className={`relative block ${sizeClass}`}>
        <Image
          src="https://fenuafindex.com/FenuaFINdex_icon.svg"
          alt=""
          fill
          className={socialLogoImageClassName}
          sizes="24px"
          unoptimized
        />
      </span>
    ),
  },
  {
    href: 'https://bsky.app/profile/physiologyfish.bsky.social/',
    icon: SiBluesky as IconType,
    ariaLabel: 'Follow us on Bluesky',
    title: 'Follow us on Bluesky',
    hoverColorClass: 'hover:text-[#0085ff] focus-visible:text-[#0085ff]',
  },
  {
    href: 'https://www.instagram.com/rummerlab/',
    icon: FaInstagram as IconType,
    ariaLabel: 'Follow us on Instagram',
    title: 'Follow us on Instagram',
    hoverColorClass: 'hover:text-[#E4405F] focus-visible:text-[#E4405F]',
  },
  {
    href: 'https://www.facebook.com/rummerlab',
    icon: FaFacebook as IconType,
    ariaLabel: 'Follow us on Facebook',
    title: 'Follow us on Facebook',
    hoverColorClass: 'hover:text-[#1877F2] focus-visible:text-[#1877F2]',
  },
  {
    href: 'https://www.youtube.com/@Physioshark',
    icon: FaYoutube as IconType,
    ariaLabel: 'Subscribe to our YouTube channel',
    title: 'Subscribe to our YouTube channel',
    hoverColorClass: 'hover:text-[#FF0000] focus-visible:text-[#FF0000]',
    footerOnly: true,
  },
  {
    href: 'https://www.researchgate.net/profile/Jodie-Rummer',
    icon: SiResearchgate as IconType,
    ariaLabel: 'Visit ResearchGate profile',
    title: 'Visit ResearchGate profile',
    hoverColorClass: 'hover:text-[#00CCBB] focus-visible:text-[#00CCBB]',
    footerOnly: true,
  },
  {
    href: 'https://scholar.google.com/citations?user=ynWS968AAAAJ',
    icon: SiGooglescholar as IconType,
    ariaLabel: 'Visit Google Scholar profile',
    title: 'Visit Google Scholar profile',
    hoverColorClass: 'hover:text-[#4285F4] focus-visible:text-[#4285F4]',
    footerOnly: true,
  },
];

interface SocialLinksGroupProps {
  iconSizeClass: string;
  className: string;
  onLinkClick?: () => void;
  /** Footer shows the full set, including YouTube, ResearchGate and Google Scholar. */
  showAll?: boolean;
}

export function SocialLinksGroup({
  iconSizeClass,
  className,
  onLinkClick,
  showAll = false,
}: SocialLinksGroupProps) {
  const links = showAll ? SOCIAL_LINKS : SOCIAL_LINKS.filter((link) => !link.footerOnly);

  return (
    <div className={className}>
      {links.map((link) => {
        if (link.isLogo) {
          return (
            <SocialIconLink
              key={link.href}
              href={link.href}
              ariaLabel={link.ariaLabel}
              title={link.title}
              isLogo
              onClick={onLinkClick}
            >
              {link.renderIcon(iconSizeClass)}
            </SocialIconLink>
          );
        }

        const Icon = link.icon;
        return (
          <SocialIconLink
            key={link.href}
            href={link.href}
            ariaLabel={link.ariaLabel}
            title={link.title}
            hoverColorClass={link.hoverColorClass}
            onClick={onLinkClick}
          >
            <Icon className={iconSizeClass} aria-hidden="true" />
          </SocialIconLink>
        );
      })}
    </div>
  );
}
