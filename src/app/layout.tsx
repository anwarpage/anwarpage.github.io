import type { Metadata, Viewport } from 'next';
import { Google_Sans_Code, Google_Sans_Flex, La_Belle_Aurore } from 'next/font/google';
import { DeskPet } from '@/components/desk-pet';
import { Providers } from '@/components/providers';
import { SiteFooter } from '@/components/site-footer';
import { siteSeo, structuredData } from '@/content/seo';
import { profile } from '@/content/site';
import { escapeScriptJson } from '@/lib/jsonld';
import './globals.css';

const googleSansFlex = Google_Sans_Flex({
  subsets: ['latin'],
  weight: 'variable',
  axes: ['ROND'],
  variable: '--font-google-sans-flex',
  display: 'optional',
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif']
});

const googleSansCode = Google_Sans_Code({
  subsets: ['latin'],
  weight: 'variable',
  style: ['normal', 'italic'],
  variable: '--font-google-sans-code',
  display: 'fallback',
  preload: false,
  fallback: ['ui-monospace', 'SFMono-Regular', 'SF Mono', 'Menlo', 'Consolas', 'monospace']
});

const laBelleAurore = La_Belle_Aurore({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-la-belle-aurore',
  display: 'fallback',
  preload: false
});

const isDev = process.env.NODE_ENV === 'development';

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? ' ws: wss:' : ''}`,
  'frame-src https://www.youtube-nocookie.com https://www.youtube.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev ? [] : ['upgrade-insecure-requests'])
].join('; ');

export const metadata: Metadata = {
  metadataBase: new URL(siteSeo.siteUrl),
  title: {
    default: siteSeo.defaultTitle,
    template: `%s | ${profile.name}`
  },
  description: siteSeo.description,
  alternates: { canonical: './' },
  referrer: 'strict-origin-when-cross-origin',
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: '/favicon/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon/favicon.ico' }
    ],
    shortcut: '/favicon/favicon.ico',
    apple: '/favicon/apple-touch-icon.png'
  },
  manifest: '/favicon/site.webmanifest',
  openGraph: {
    type: 'website',
    locale: siteSeo.locale,
    siteName: profile.name,
    title: siteSeo.defaultTitle,
    description: siteSeo.description,
    url: siteSeo.siteUrl,
    images: [
      {
        url: siteSeo.image,
        width: siteSeo.imageWidth,
        height: siteSeo.imageHeight,
        alt: `Portrait of ${profile.name}`
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: siteSeo.defaultTitle,
    description: siteSeo.description,
    images: [siteSeo.image]
  }
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#121211' }
  ]
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${googleSansFlex.variable} ${googleSansCode.variable} ${laBelleAurore.variable}`}
    >
      <head>
        <meta httpEquiv="Content-Security-Policy" content={contentSecurityPolicy} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: escapeScriptJson(JSON.stringify(structuredData))
          }}
        />
      </head>
      <body className="antialiased">
        <Providers>
          <div className="site-shell">
            <main>{children}</main>
            <SiteFooter />
          </div>
          <DeskPet />
        </Providers>
      </body>
    </html>
  );
}
