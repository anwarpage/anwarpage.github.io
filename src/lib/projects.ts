import 'server-only';

import {
  asList,
  asString,
  coerceFrontmatter,
  sanitizeSafeUrl,
  type CoercedFrontmatter,
  type FrontmatterFieldType
} from '@/lib/frontmatter';
import {
  extractDescription,
  formatMonthYear,
  formatYear,
  loadContent,
  normalizeSlug,
  readContentFiles,
  titleFromFileStem
} from '@/lib/md-content';
import { renderMarkdownToHtml } from '@/lib/markdown';

const PROJECT_SCHEMA = {
  title: 'string',
  shortTitle: 'string',
  description: 'string',
  date: 'string',
  category: 'string',
  tags: 'list',
  image: 'string',
  liveUrl: 'string',
  githubUrl: 'list',
  techStack: 'list',
  draft: 'boolean'
} as const satisfies Record<string, FrontmatterFieldType>;

export type ProjectGithubLink = {
  url: string;
  label: string | null;
};

export type ProjectSummary = {
  slug: string;
  title: string;
  shortTitle: string;
  date: string;
  dateLabel: string;
  year: string;
  category: string;
  shortType: string;
  tags: string[];
  imageUrl: string | null;
  liveUrl: string | null;
  githubLinks: ProjectGithubLink[];
  techStack: string[];
  description: string;
  draft: boolean;
};

export type ProjectDetail = ProjectSummary & {
  contentHtml: string;
};

type StoredProject = ProjectSummary & {
  body: string;
};

function deriveShortTitle(title: string, explicitShortTitle: string): string {
  if (explicitShortTitle) return explicitShortTitle;
  const separatorIndex = title.indexOf(' - ');
  return separatorIndex < 0 ? title : title.slice(0, separatorIndex).trim();
}

function asGithubLinks(value: CoercedFrontmatter[keyof CoercedFrontmatter]): ProjectGithubLink[] {
  return asList(value).flatMap((entry) => {
    const pipeIndex = entry.indexOf('|');
    const rawLabel = pipeIndex >= 0 ? entry.slice(0, pipeIndex).trim() : '';
    const rawUrl = pipeIndex >= 0 ? entry.slice(pipeIndex + 1).trim() : entry;
    const url = sanitizeSafeUrl(rawUrl);
    return url ? [{ url, label: rawLabel || null }] : [];
  });
}

const getAllProjects = loadContent((): StoredProject[] =>
  readContentFiles('projects')
    .map((file) => {
      const fm = coerceFrontmatter(file.attributes, PROJECT_SCHEMA);
      const date = asString(fm.date) || '2024-01-01';
      const title = asString(fm.title) || titleFromFileStem(file.slug);
      const description =
        asString(fm.description) ||
        extractDescription(file.body, 'Project notes and implementation details.');
      const category = asString(fm.category) || 'Software';
      const tags = asList(fm.tags);

      return {
        slug: file.slug,
        title,
        shortTitle: deriveShortTitle(title, asString(fm.shortTitle)),
        date,
        dateLabel: formatMonthYear(date),
        year: formatYear(date),
        category,
        shortType: formatShortType(category, tags),
        tags,
        imageUrl: sanitizeSafeUrl(fm.image),
        liveUrl: sanitizeSafeUrl(fm.liveUrl),
        githubLinks: asGithubLinks(fm.githubUrl),
        techStack: asList(fm.techStack),
        description,
        draft: fm.draft === true,
        body: file.body
      };
    })
    .filter((project) => process.env.NODE_ENV !== 'production' || !project.draft)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
);

export function formatShortType(category: string, tags: string[] = []): string {
  const lower = `${category} ${tags.join(' ')}`.toLowerCase();
  if (lower.includes('iot') || lower.includes('hardware') || lower.includes('esp32')) return 'IoT';
  if (lower.includes('mobile') || lower.includes('android') || lower.includes('flutter')) return 'Mobile';
  if (lower.includes('cli') || lower.includes('console')) return 'CLI';
  if (lower.includes('game')) return 'Game';
  if (lower.includes('machine learning') || lower.includes('computer vision') || lower.includes('ai')) return 'AI';
  if (lower.includes('web')) return 'Web';
  if (lower.includes('cloud')) return 'Cloud';
  return 'App';
}

export function getPublishedProjects(): ProjectSummary[] {
  return getAllProjects().map(({ body: _omit, ...summary }) => {
    void _omit;
    return summary;
  });
}

export function getProjectBySlug(slug: string): ProjectDetail | null {
  const normalized = normalizeSlug(slug);
  const project = getAllProjects().find((item) => item.slug === normalized);
  if (!project) return null;
  const { body, ...summary } = project;
  return { ...summary, contentHtml: renderMarkdownToHtml(body) };
}
