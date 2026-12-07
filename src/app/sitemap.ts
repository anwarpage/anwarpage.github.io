import type { MetadataRoute } from 'next';
import { siteSeo } from '@/content/seo';
import { contentNavLinks } from '@/content/site';
import { getPublishedProjects } from '@/lib/projects';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteSeo.siteUrl;
  const home: MetadataRoute.Sitemap = [
    {
      url: base,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1
    }
  ];
  const core: MetadataRoute.Sitemap = contentNavLinks.map((item) => ({
    url: `${base}/${item.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 0.8
  }));
  const projects: MetadataRoute.Sitemap = getPublishedProjects().map((project) => ({
    url: `${base}/projects/${project.slug}`,
    lastModified: new Date(project.date),
    changeFrequency: 'monthly',
    priority: 0.7
  }));

  return [...home, ...core, ...projects];
}
