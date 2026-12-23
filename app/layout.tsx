import type { Metadata, Viewport } from 'next';
import './globals.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { Analytics } from "@vercel/analytics/react"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { Archivo } from "next/font/google"
import { GoogleAnalytics } from '@next/third-parties/google'

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  style: ["normal", "italic"],
  variable: "--font-archivo",
})

export const viewport: Viewport = {
  colorScheme: 'light dark',
}

export const metadata: Metadata = {
  metadataBase: new URL('https://rummerlab.com'),
  title: "RummerLab | Marine physiology and conservation research",
  description:
    "RummerLab, led by Professor Jodie Rummer at James Cook University, studies how sharks and reef fishes cope with warming, acidification and other stressors in a changing ocean.",
  openGraph: {
    title: "RummerLab - Dr Jodie Rummer's Marine Science Lab",
    description: "Researching fish physiology, marine conservation, and environmental stressors on the Great Barrier Reef and beyond.",
    url: "https://rummerlab.com",
    siteName: "RummerLab",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RummerLab - Dr Jodie Rummer's Marine Science Lab",
    description: "Researching fish physiology, marine conservation, and environmental stressors on the Great Barrier Reef and beyond.",
    creator: "@rummerlab",
    site: "@rummerlab",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={archivo.variable}>
      <body 
        className="min-h-screen bg-white font-sans antialiased dark:bg-gray-950"
        suppressHydrationWarning
      >
        <Navbar />
        <main id="main-content" tabIndex={-1} className="pt-16 outline-none">
          {children}
        </main>
        <Footer />
        <Analytics />
        <SpeedInsights />
        {process.env.NEXT_PUBLIC_GA_PROPERTY_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_PROPERTY_ID} />
        )}
      </body>
    </html>
  )
}
