import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Sans } from "next/font/google";
import "./globals.css";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import StartWhenLoaded from "@/components/layout/StartWhenLoaded";
import JsonLd from "@/components/JsonLd";
import BannerProvider from "@/components/ads/BannerProvider";
import Popunder from "@/components/ads/Popunder";
import SocialBar from "@/components/ads/SocialBar";
import Script from "next/script";
import { Fragment } from "react";
import { LOGO_IMAGE, SITE_NAME, SITE_URL, SOCIAL_IMAGE } from "@/lib/site";

// Titles. The width axis gives them their wide, cinematic shape. Their stand-in while the
// font loads is "Title Fallback" in globals.css, because the automatic one ignores the width.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-title", display: "swap", adjustFontFallback: false });
// Everything else.
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });

const TITLE = `${SITE_NAME}: Discover Movies & TV Shows`;
const DESCRIPTION =
  'Find your next movie or TV show: trailers, cast, ratings and reviews, curated collections, and a picker that suggests what to watch tonight.';

export const viewport: Viewport = {
  themeColor: '#050505',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  colorScheme: 'dark',
};

// Defaults only. Each page sets its own title, description and canonical URL
// with pageMetadata(). There is no canonical here, because every page would inherit it.
// The longest time one page may take to build. TMDB gets two tries of five seconds.
export const maxDuration = 20;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s | ${SITE_NAME}` },
  description: DESCRIPTION,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: SITE_NAME,
    locale: 'en_US',
    type: 'website',
    images: [{ url: SOCIAL_IMAGE, width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [SOCIAL_IMAGE] },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
      { url: '/brand/favicon-96.png', sizes: '96x96', type: 'image/png' },
      { url: '/brand/favicon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: { url: '/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
  },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  category: 'entertainment',
  applicationName: SITE_NAME,
  appleWebApp: { title: SITE_NAME, statusBarStyle: 'black-translucent', capable: true },
  formatDetection: { email: false, address: false, telephone: false },
};

const structuredData = {
  '@graph': [
    {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
      description: DESCRIPTION,
      inLanguage: 'en-US',
      potentialAction: {
        '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
        'query-input': 'required name=search_term_string',
      },
    },
    { '@type': 'Organization', name: SITE_NAME, url: SITE_URL, logo: LOGO_IMAGE },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <StartWhenLoaded>
      <html
        lang="en"
        className={`${archivo.variable} ${instrument.variable}`}
      >
        <head>
          <link rel="preconnect" href="https://image.tmdb.org" />
        </head>
        <body className="font-sans antialiased">
          <Script
            src="https://www.googletagmanager.com/gtm.js?id=GTM-MVBTKVLW"
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-GMXNZNXN2X');
            `}
          </Script>

          <JsonLd data={structuredData} />

          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-ctl focus:bg-lime focus:px-4 focus:py-2.5 focus:font-semibold focus:text-ink"
          >
            Skip to content
          </a>
          <SiteHeader />

          <BannerProvider>
            <main id="main-content" className="min-h-[70vh]">
              {/* The named fragment is part of the fix explained in StartWhenLoaded. */}
              <Fragment key="page">{children}</Fragment>
            </main>
          </BannerProvider>
          <Popunder />
          <SocialBar />
          <SiteFooter />
        </body>
      </html>
    </StartWhenLoaded>
  );
}
