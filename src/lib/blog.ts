import 'server-only';

import { asString, coerceFrontmatter, sanitizeSafeUrl } from '@/lib/frontmatter';
import {
  extractDescription,
  formatFullDate,
  formatMonthYear,
  formatYear,
  loadContent,
  readContentFiles,
  titleFromFileStem
} from '@/lib/md-content';

const BLOG_SCHEMA = {
  title: 'string',
  description: 'string',
  date: 'string',
  category: 'string',
  readTime: 'string',
  mediumUrl: 'string',
  draft: 'boolean'
} as const;

export type BlogEntry = {
  slug: string;
  title: string;
  date: string;
  dateLabel: string;
  fullDateLabel: string;
  year: string;
  category: string;
  shortType: string;
  readTime: string;
  description: string;
  mediumUrl: string | null;
  draft: boolean;
};

function formatShortBlogType(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('machine learning') || lower.includes('ai')) return 'AI';
  if (lower.includes('cloud')) return 'Cloud';
  if (lower.includes('web')) return 'Web';
  return 'Essay';
}

const getAllPosts = loadContent((): BlogEntry[] =>
  readContentFiles('blog')
    .map((file) => {
      const fm = coerceFrontmatter(file.attributes, BLOG_SCHEMA);
      const date = asString(fm.date) || '2025-01-01';
      const category = asString(fm.category) || 'Essay';
      return {
        slug: file.slug,
        title: asString(fm.title) || titleFromFileStem(file.slug),
        date,
        dateLabel: formatMonthYear(date),
        fullDateLabel: formatFullDate(date),
        year: formatYear(date),
        category,
        shortType: formatShortBlogType(category),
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
