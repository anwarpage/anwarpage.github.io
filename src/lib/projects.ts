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
  category: 'list',
  image: 'string',
  liveUrl: 'string',
  githubUrl: 'list',
  team: 'team',
  institution: 'semicolon-list',
  techStack: 'list',
  tags: 'list',
  draft: 'boolean'
} as const satisfies Record<string, FrontmatterFieldType>;

export type ProjectGithubLink = {
  url: string;
  label: string | null;
};

export type ProjectMember = {
  name: string;
  githubUrl: string | null;
};

export type ProjectSummary = {
  slug: string;
  title: string;
  shortTitle: string;
  date: string;
  dateLabel: string;
  year: string;
  categories: string[];
  imageUrl: string | null;
  liveUrl: string | null;
  githubLinks: ProjectGithubLink[];
  team: ProjectMember[];
  institutions: string[];
  techStack: string[];
  tags: string[];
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

function asTeam(value: CoercedFrontmatter[keyof CoercedFrontmatter]): ProjectMember[] {
  return asList(value).flatMap((entry) => {
    const pipeIndex = entry.indexOf('|');
    const name = (pipeIndex >= 0 ? entry.slice(0, pipeIndex) : entry).trim();
    if (!name) return [];
    const githubUrl = pipeIndex >= 0 ? sanitizeSafeUrl(entry.slice(pipeIndex + 1)) : null;
    return [{ name, githubUrl }];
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
      const parsedCategories = asList(fm.category);
      const categories = parsedCategories.length > 0 ? parsedCategories : ['Systems'];

      return {
        slug: file.slug,
        title,
        shortTitle: deriveShortTitle(title, asString(fm.shortTitle)),
        date,
        dateLabel: formatMonthYear(date),
        year: formatYear(date),
        categories,
        imageUrl: sanitizeSafeUrl(fm.image),
        liveUrl: sanitizeSafeUrl(fm.liveUrl),
        githubLinks: asGithubLinks(fm.githubUrl),
        team: asTeam(fm.team),
        institutions: asList(fm.institution),
        techStack: asList(fm.techStack),
        tags: asList(fm.tags),
        description,
        draft: fm.draft === true,
        body: file.body
      };
    })
    .filter((project) => process.env.NODE_ENV !== 'production' || !project.draft)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
);

export function getPublishedProjects(): ProjectSummary[] {
  return getAllProjects().map(({ body: _omit, ...summary }) => {
    void _omit;
    return summary;
  });
}

export function getProjectSummaryBySlug(slug: string): ProjectSummary | null {
  const normalized = normalizeSlug(slug);
  const project = getAllProjects().find((item) => item.slug === normalized);
  if (!project) return null;
  const { body: _omit, ...summary } = project;
  void _omit;
  return summary;
}

export function getProjectBySlug(slug: string): ProjectDetail | null {
  const normalized = normalizeSlug(slug);
  const project = getAllProjects().find((item) => item.slug === normalized);
  if (!project) return null;
  const { body, ...summary } = project;
  return { ...summary, contentHtml: renderMarkdownToHtml(body) };
}
