"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { FaInstagram, FaFacebook, FaChevronDown } from "react-icons/fa"
import { SiBluesky } from "react-icons/si"
import {
    useEffect,
    useRef,
    useState,
    type FocusEvent,
    type KeyboardEvent,
    type PointerEvent,
    type ReactElement,
} from "react"
import { IconType } from "react-icons"
import { RummerLabMark } from "@/components/RummerLabMark"
import { SocialIconLink, socialLogoImageClassName } from "./SocialIconLink"

interface NavDropdownItem {
    href: string
    label: string
}

interface NavDropdownGroup {
    label: string
    type: "dropdown"
    items: NavDropdownItem[]
}

interface NavDirectLink {
    href: string
    label: string
    type?: undefined
}

type NavItem = NavDropdownGroup | NavDirectLink

const isRouteActive = (pathname: string, href: string): boolean => {
    if (href === "/") return pathname === "/"
    return pathname === href || pathname.startsWith(`${href}/`)
}

const getSubmenuId = (label: string): string =>
    `nav-submenu-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`

export default function Navbar() {
    const pathname = usePathname() || "/"
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
    const mobileToggleRef = useRef<HTMLButtonElement | null>(null)
    const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({})
    const navRef = useRef<HTMLElement | null>(null)

    useEffect(() => {
        if (activeDropdown === null) return

        const handleOutsidePointerDown = (event: globalThis.PointerEvent) => {
            if (!navRef.current?.contains(event.target as Node)) {
                setActiveDropdown(null)
            }
        }

        document.addEventListener("pointerdown", handleOutsidePointerDown)
        return () => {
            document.removeEventListener("pointerdown", handleOutsidePointerDown)
        }
    }, [activeDropdown])

    const handleLinkClick = () => {
        setIsMenuOpen(false)
        setActiveDropdown(null)
    }

    const handleToggleMenu = () => {
        setIsMenuOpen((prev) => !prev)
    }

    const handleDropdownPointerEnter = (label: string, event: PointerEvent<HTMLLIElement>) => {
        if (event.pointerType === "touch") return
        if (typeof window !== "undefined" && !window.matchMedia("(hover: hover)").matches) return
        setActiveDropdown(label)
    }

    const handleDropdownPointerLeave = (event: PointerEvent<HTMLLIElement>) => {
        if (event.pointerType === "touch") return
        if (typeof window !== "undefined" && !window.matchMedia("(hover: hover)").matches) return
        setActiveDropdown(null)
    }

    const handleDropdownBlur = (event: FocusEvent<HTMLLIElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setActiveDropdown(null)
        }
    }

    const handleDropdownKeyDown = (label: string, event: KeyboardEvent<HTMLLIElement>) => {
        if (event.key === "Escape") {
            setActiveDropdown(null)
            triggerRefs.current[label]?.focus()
        }
    }

    const handleMobileMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "Escape") {
            setIsMenuOpen(false)
            mobileToggleRef.current?.focus()
        }
    }

    type LogoSocialLink = {
        href: string
        ariaLabel: string
        title: string
        isLogo: true
        renderIcon: (sizeClass: string) => ReactElement
    }

    type BrandSocialLink = {
        href: string
        ariaLabel: string
        title: string
        isLogo?: false
        hoverColorClass: string
        icon: IconType
    }

    type SocialLink = LogoSocialLink | BrandSocialLink

    const socialLinks: SocialLink[] = [
        {
            href: "https://jodierummer.com",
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
            href: "https://physioshark.org",
            ariaLabel: "Visit Physioshark website",
            title: "Visit Physioshark Project website",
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
            href: "https://fenuafindex.com",
            ariaLabel: "Visit Fenua FINdex",
            title: "Visit Fenua FINdex",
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
            href: "https://bsky.app/profile/physiologyfish.bsky.social/",
            icon: SiBluesky as IconType,
            ariaLabel: "Follow us on Bluesky",
            title: "Follow us on Bluesky",
            hoverColorClass: "hover:text-[#0085ff] focus-visible:text-[#0085ff]",
        },
        {
            href: "https://www.instagram.com/rummerlab/",
            icon: FaInstagram as IconType,
            ariaLabel: "Follow us on Instagram",
            title: "Follow us on Instagram",
            hoverColorClass: "hover:text-[#E4405F] focus-visible:text-[#E4405F]",
        },
        {
            href: "https://www.facebook.com/rummerlab",
            icon: FaFacebook as IconType,
            ariaLabel: "Follow us on Facebook",
            title: "Follow us on Facebook",
            hoverColorClass: "hover:text-[#1877F2] focus-visible:text-[#1877F2]",
        },
    ]

    const renderSocialIcon = (link: SocialLink, iconSizeClass: string) => {
        if (link.isLogo) {
            return (
                <SocialIconLink
                    key={link.href}
                    href={link.href}
                    ariaLabel={link.ariaLabel}
                    title={link.title}
                    isLogo
                    onClick={handleLinkClick}
                >
                    {link.renderIcon(iconSizeClass)}
                </SocialIconLink>
            )
        }

        const Icon = link.icon

        return (
            <SocialIconLink
                key={link.href}
                href={link.href}
                ariaLabel={link.ariaLabel}
                title={link.title}
                hoverColorClass={link.hoverColorClass}
                onClick={handleLinkClick}
            >
                <Icon className={iconSizeClass} aria-hidden="true" />
            </SocialIconLink>
        )
    }

    const navItems: NavItem[] = [
        {
            label: "Research",
            type: "dropdown",
            items: [
                { href: "/research", label: "Overview" },
                { href: "/environmental-stressors", label: "Environmental Stressors" },
                { href: "/future-environments", label: "Future Environments" },
                { href: "/in-vivo-protocols", label: "In Vivo Protocols" },
                { href: "/climate-change", label: "Climate Change" },
                { href: "/conservation", label: "Conservation" },
                { href: "/donations", label: "Donations" },
            ],
        },
        {
            label: "RummerLab",
            type: "dropdown",
            items: [
                { href: "/about", label: "About" },
                { href: "/team", label: "Team" },
                { href: "/collaborators", label: "Collaborators" },
                { href: "/join", label: "Join Us" },
            ],
        },
        { href: "/publications", label: "Publications" },
        {
            label: "Media",
            type: "dropdown",
            items: [
                { href: "/media", label: "Media" },
                { href: "/media-kit", label: "Media Kit" },
                { href: "/gallery", label: "Gallery" },
                { href: "/podcast", label: "Podcast" },
                { href: "/blog", label: "Blog" },
            ],
        },
        { href: "/physioshark-project", label: "Physioshark" },
        { href: "/contact", label: "Contact" },
    ]

    const desktopLinkBase =
        "link-underline rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-200 hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 xl:px-3"
    const activeTextClass =
        "font-semibold text-blue-700 dark:text-blue-300 underline decoration-2 underline-offset-4"
    const inactiveDesktopTextClass = "text-gray-700 dark:text-gray-200"

    return (
        <header className="fixed top-0 left-0 right-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur-xs dark:border-gray-800 dark:bg-gray-950/90">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-white"
            >
                Skip to main content
            </a>

            <nav ref={navRef} aria-label="Primary">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between gap-3">
                        <div className="flex shrink-0 items-center">
                            <Link
                                href="/"
                                className="group flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                                aria-label="RummerLab home"
                                onClick={handleLinkClick}
                            >
                                <RummerLabMark
                                    className="shrink-0 rounded-md bg-white p-0.5 shadow-sm ring-1 ring-black/5 dark:bg-gray-900 dark:ring-white/10"
                                    imageClassName="h-8 w-auto sm:h-9 dark:brightness-0 dark:invert"
                                />
                                <span className="bg-linear-to-r from-blue-600 via-cyan-500 to-blue-600 bg-size-[200%_100%] bg-position-[0%_50%] bg-clip-text text-2xl font-bold text-transparent transition-all duration-500 ease-in-out group-hover:bg-position-[100%_50%] dark:from-blue-400 dark:via-cyan-300 dark:to-blue-400">
                                    RummerLab
                                </span>
                            </Link>
                        </div>

                        {/* Desktop Navigation — lg+ so brand never collides with links at mid widths */}
                        <ul className="hidden min-w-0 flex-1 items-center justify-end gap-x-1 lg:flex xl:gap-x-3">
                            <li>
                                <Link
                                    href="/"
                                    aria-current={isRouteActive(pathname, "/") ? "page" : undefined}
                                    className={`${desktopLinkBase} ${
                                        isRouteActive(pathname, "/")
                                            ? activeTextClass
                                            : inactiveDesktopTextClass
                                    }`}
                                >
                                    Home
                                </Link>
                            </li>
                            {navItems.map((item) => {
                                if (item.type === "dropdown") {
                                    const submenuId = getSubmenuId(item.label)
                                    const isOpen = activeDropdown === item.label
                                    const hasActiveChild = item.items.some((subItem) =>
                                        isRouteActive(pathname, subItem.href),
                                    )

                                    return (
                                        <li
                                            key={item.label}
                                            className="relative"
                                            onPointerEnter={(event) =>
                                                handleDropdownPointerEnter(item.label, event)
                                            }
                                            onPointerLeave={handleDropdownPointerLeave}
                                            onBlur={handleDropdownBlur}
                                            onKeyDown={(event) =>
                                                handleDropdownKeyDown(item.label, event)
                                            }
                                        >
                                            <button
                                                ref={(el) => {
                                                    triggerRefs.current[item.label] = el
                                                }}
                                                type="button"
                                                className={`flex cursor-pointer items-center rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-200 hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 xl:px-3 ${
                                                    hasActiveChild
                                                        ? activeTextClass
                                                        : inactiveDesktopTextClass
                                                }`}
                                                onClick={() =>
                                                    setActiveDropdown(isOpen ? null : item.label)
                                                }
                                                aria-expanded={isOpen}
                                                aria-controls={submenuId}
                                            >
                                                {item.label}
                                                <FaChevronDown
                                                    className={`ml-1 h-3 w-3 transition-transform duration-200 ${
                                                        isOpen ? "rotate-180" : ""
                                                    }`}
                                                    aria-hidden="true"
                                                />
                                            </button>
                                            <div
                                                id={submenuId}
                                                className={`absolute left-0 top-full z-50 w-52 origin-top-left pt-2 transition-all duration-200 ${
                                                    isOpen
                                                        ? "visible translate-y-0 scale-100 opacity-100"
                                                        : "invisible pointer-events-none -translate-y-1 scale-95 opacity-0"
                                                }`}
                                            >
                                                <ul className="rounded-md border border-gray-200/70 bg-white py-1 shadow-lg dark:border-gray-800 dark:bg-gray-900">
                                                    {item.items.map((subItem) => {
                                                        const isChildActive = isRouteActive(
                                                            pathname,
                                                            subItem.href,
                                                        )
                                                        return (
                                                            <li key={subItem.href}>
                                                                <Link
                                                                    href={subItem.href}
                                                                    aria-current={
                                                                        isChildActive
                                                                            ? "page"
                                                                            : undefined
                                                                    }
                                                                    className={`block px-4 py-2 text-sm transition-colors duration-200 hover:bg-blue-50 hover:text-blue-600 focus-visible:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-500 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 ${
                                                                        isChildActive
                                                                            ? "bg-blue-50/70 font-semibold text-blue-700 underline decoration-2 underline-offset-4 dark:bg-blue-950/40 dark:text-blue-300"
                                                                            : "text-gray-700 dark:text-gray-200"
                                                                    }`}
                                                                    onClick={handleLinkClick}
                                                                >
                                                                    {subItem.label}
                                                                </Link>
                                                            </li>
                                                        )
                                                    })}
                                                </ul>
                                            </div>
                                        </li>
                                    )
                                }

                                const isItemActive = isRouteActive(pathname, item.href)
                                return (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            aria-current={isItemActive ? "page" : undefined}
                                            className={`${desktopLinkBase} ${
                                                isItemActive
                                                    ? activeTextClass
                                                    : inactiveDesktopTextClass
                                            }`}
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>

                        {/* Social Icons — xl+ so they never squeeze the brand/nav */}
                        <div className="hidden shrink-0 items-center space-x-4 xl:flex">
                            {socialLinks.map((link) => renderSocialIcon(link, "h-5 w-5"))}
                        </div>

                        {/* Mobile / tablet menu button */}
                        <div className="flex shrink-0 items-center lg:hidden">
                            <button
                                ref={mobileToggleRef}
                                type="button"
                                onClick={handleToggleMenu}
                                aria-expanded={isMenuOpen}
                                aria-controls="mobile-nav-menu"
                                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-gray-500 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-gray-50"
                            >
                                <span className="sr-only">
                                    {isMenuOpen ? "Close main menu" : "Open main menu"}
                                </span>
                                <svg
                                    className={`${isMenuOpen ? "hidden" : "block"} h-6 w-6`}
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                </svg>
                                <svg
                                    className={`${isMenuOpen ? "block" : "hidden"} h-6 w-6`}
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile menu */}
                <div
                    id="mobile-nav-menu"
                    hidden={!isMenuOpen}
                    onKeyDown={handleMobileMenuKeyDown}
                    className={`${
                        isMenuOpen ? "block" : "hidden"
                    } max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950 lg:hidden`}
                >
                    <ul className="space-y-1 px-2 pt-2 pb-3">
                        <li>
                            <Link
                                href="/"
                                aria-current={isRouteActive(pathname, "/") ? "page" : undefined}
                                className={`block rounded-md px-3 py-2 text-base font-medium transition-colors duration-200 hover:bg-gray-50 hover:text-blue-600 dark:hover:bg-gray-800 dark:hover:text-blue-400 ${
                                    isRouteActive(pathname, "/")
                                        ? "bg-blue-50/70 font-semibold text-blue-700 underline decoration-2 underline-offset-4 dark:bg-blue-950/40 dark:text-blue-300"
                                        : "text-gray-700 dark:text-gray-200"
                                }`}
                                onClick={handleLinkClick}
                            >
                                Home
                            </Link>
                        </li>
                        {navItems.map((item) =>
                            item.type === "dropdown" ? (
                                <li key={item.label}>
                                    <div className="px-3 py-2 text-base font-medium text-gray-900 dark:text-gray-100">
                                        {item.label}
                                    </div>
                                    <ul className="pl-4">
                                        {item.items.map((subItem) => {
                                            const isChildActive = isRouteActive(
                                                pathname,
                                                subItem.href,
                                            )
                                            return (
                                                <li key={subItem.href}>
                                                    <Link
                                                        href={subItem.href}
                                                        aria-current={
                                                            isChildActive ? "page" : undefined
                                                        }
                                                        className={`block rounded-md px-3 py-2 text-base font-medium transition-colors duration-200 hover:bg-gray-50 hover:text-blue-600 dark:hover:bg-gray-800 dark:hover:text-blue-400 ${
                                                            isChildActive
                                                                ? "bg-blue-50/70 font-semibold text-blue-700 underline decoration-2 underline-offset-4 dark:bg-blue-950/40 dark:text-blue-300"
                                                                : "text-gray-700 dark:text-gray-200"
                                                        }`}
                                                        onClick={handleLinkClick}
                                                    >
                                                        {subItem.label}
                                                    </Link>
                                                </li>
                                            )
                                        })}
                                    </ul>
                                </li>
                            ) : (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        aria-current={
                                            isRouteActive(pathname, item.href) ? "page" : undefined
                                        }
                                        className={`block rounded-md px-3 py-2 text-base font-medium transition-colors duration-200 hover:bg-gray-50 hover:text-blue-600 dark:hover:bg-gray-800 dark:hover:text-blue-400 ${
                                            isRouteActive(pathname, item.href)
                                                ? "bg-blue-50/70 font-semibold text-blue-700 underline decoration-2 underline-offset-4 dark:bg-blue-950/40 dark:text-blue-300"
                                                : "text-gray-700 dark:text-gray-200"
                                        }`}
                                        onClick={handleLinkClick}
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ),
                        )}
                    </ul>
                    <div className="flex justify-center space-x-4 border-t border-gray-200 pt-4 pb-3 dark:border-gray-800">
                        {socialLinks.map((link) => renderSocialIcon(link, "h-6 w-6"))}
                    </div>
                </div>
            </nav>
        </header>
    )
}
