import 'server-only';

import { asString, coerceFrontmatter, sanitizeSafeUrl } from '@/lib/frontmatter';
import {
  extractDescription,
  formatFullDate,
  loadContent,
  readContentFiles,
  titleFromFileStem
} from '@/lib/md-content';

const BLOG_SCHEMA = {
  title: 'string',
  description: 'string',
  date: 'string',
  readTime: 'string',
  mediumUrl: 'string',
  draft: 'boolean'
} as const;

export type BlogEntry = {
  slug: string;
  title: string;
  date: string;
  fullDateLabel: string;
  readTime: string;
  description: string;
  mediumUrl: string | null;
  draft: boolean;
};

const getAllPosts = loadContent((): BlogEntry[] =>
  readContentFiles('blog')
    .map((file) => {
      const fm = coerceFrontmatter(file.attributes, BLOG_SCHEMA);
      const date = asString(fm.date) || '2025-01-01';
      return {
        slug: file.slug,
        title: asString(fm.title) || titleFromFileStem(file.slug),
        date,
        fullDateLabel: formatFullDate(date),
        readTime: asString(fm.readTime) || '5 min read',
        description:
          asString(fm.description) || extractDescription(file.body, 'Read the full essay on Medium.'),
        mediumUrl: sanitizeSafeUrl(fm.mediumUrl),
        draft: fm.draft === true
      };
    })
    .filter((post) => process.env.NODE_ENV !== 'production' || !post.draft)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
);

export function getPublishedBlogPosts(): BlogEntry[] {
  return getAllPosts().map((post) => ({ ...post }));
}
