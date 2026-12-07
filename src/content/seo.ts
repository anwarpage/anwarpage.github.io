import type { Metadata } from 'next';
import { profile, socialLinks } from '@/content/site';

export const siteSeo = {
  siteUrl: profile.siteUrl,
  defaultTitle: `${profile.name} - ${profile.role}`,
  description: profile.siteDescription,
  locale: 'en_US',
  image: '/profile/profile.avif',
  imageWidth: 480,
  imageHeight: 480,
  aliases: [
    'M. Kaspul Anwar',
    'Kaspul Anwar',
    'M Kaspul Anwar',
    'Muhammad Kaspul Anwar',
    'Kaspul',
    'Anwar'
  ],
  sameAs: socialLinks.map((link) => link.href)
} as const;

export const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${siteSeo.siteUrl}/#person`,
      name: profile.name,
      givenName: 'Kaspul',
      familyName: 'Anwar',
      alternateName: siteSeo.aliases,
      url: siteSeo.siteUrl,
      image: new URL(siteSeo.image, siteSeo.siteUrl).toString(),
      jobTitle: profile.role,
      email: `mailto:${profile.email}`,
      sameAs: siteSeo.sameAs,
      knowsAbout: [
        'Machine Learning',
        'Computer Vision',
        'Natural Language Processing',
        'Data Analytics',
        'Artificial Intelligence',
        'Software Engineering',
        'Python',
        'PyTorch',
        'TensorFlow',
        'TypeScript'
      ]
    },
    {
      '@type': 'WebSite',
      '@id': `${siteSeo.siteUrl}/#website`,
      url: siteSeo.siteUrl,
      name: profile.name,
      alternateName: 'anwar.page',
      inLanguage: 'en',
      publisher: { '@id': `${siteSeo.siteUrl}/#person` }
    }
  ]
} as const;

export function buildPageMetadata({
  title,
  description,
  path
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: siteSeo.locale,
      siteName: profile.name,
      title,
      description,
      url: path,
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
      title,
      description,
      images: [siteSeo.image]
    }
  };
}
