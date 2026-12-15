import Image from 'next/image';
import type { ReactElement } from 'react';
import type { IconType } from 'react-icons';
import { FaFacebook, FaInstagram } from 'react-icons/fa';
import { SiBluesky } from 'react-icons/si';
import { SocialIconLink, socialLogoImageClassName } from '../SocialIconLink';

interface LogoSocialLink {
  href: string;
  ariaLabel: string;
  title: string;
  isLogo: true;
  renderIcon: (sizeClass: string) => ReactElement;
}

interface BrandSocialLink {
  href: string;
  ariaLabel: string;
  title: string;
  isLogo?: false;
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
];

interface SocialLinksGroupProps {
  iconSizeClass: string;
  className: string;
  onLinkClick: () => void;
}

export function SocialLinksGroup({
  iconSizeClass,
  className,
  onLinkClick,
}: SocialLinksGroupProps) {
  return (
    <div className={className}>
      {SOCIAL_LINKS.map((link) => {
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
