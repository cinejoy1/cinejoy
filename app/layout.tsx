import type { Metadata, Viewport } from "next";
import { Inter, Montserrat, DM_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import AdsterraPopunder from "@/components/AdsterraPopunder";
import Script from "next/script";
import { SITE_NAME, SITE_URL, SOCIAL_IMAGE } from "@/lib/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const TITLE = 'FlixTor - Discover Movies & TV Shows';
const DESCRIPTION =
  'Find your next movie or TV show: trailers, cast, ratings and reviews, themed lists, and a quick quiz that suggests what to watch.';

export const viewport: Viewport = {
  themeColor: '#06080C',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  colorScheme: 'dark',
};

const favicon = (size: number) => ({
  url: `/img/favicons/favicon-${size}x${size}.png`, sizes: `${size}x${size}`, type: 'image/png',
});

// Defaults only. Each page sets its own title, description and canonical URL
// with pageMetadata(). There is no canonical here, because every page would inherit it.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: '%s | FlixTor' },
  description: DESCRIPTION,
  authors: [{ name: 'FlixTor Team' }],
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
    images: [{ url: SOCIAL_IMAGE, width: 1254, height: 1254, alt: SITE_NAME }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [SOCIAL_IMAGE] },
  icons: {
    icon: [16, 32, 48, 96].map(favicon),
    shortcut: '/img/favicons/favicon.ico',
    apple: { url: '/img/favicons/apple-touch-icon-180x180.png', sizes: '180x180', type: 'image/png' },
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
    { '@type': 'Organization', name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/img/brand-logo.png` },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${montserrat.variable} ${dmSans.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://image.tmdb.org" />
      </head>
      <body className="font-sans antialiased bg-[#06080C] text-white">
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
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[250] focus:px-4 focus:py-2 focus:bg-[#01FAFD] focus:text-[#06080C] focus:rounded-lg focus:font-bold"
        >
          Skip to content
        </a>
        <Navbar />

        <main id="main-content" className="min-h-screen">
          {children}
        </main>
        <AdsterraPopunder />
        <Footer />
      </body>
    </html>
  );
}