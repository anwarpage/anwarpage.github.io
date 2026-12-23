import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { BackBar } from '@/components/back-bar';
import { MarkdownArticle } from '@/components/markdown-article';
import { SocialIcon } from '@/components/social-icon';
import { TechIcon } from '@/components/tech-icon';
import { siteSeo } from '@/content/seo';
import { profile } from '@/content/site';
import { escapeScriptJson } from '@/lib/jsonld';
import {
  getProjectBySlug,
  getProjectSummaryBySlug,
  getPublishedProjects
} from '@/lib/projects';

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectSummaryBySlug(slug);
  if (!project) return { title: 'Not Found', robots: { index: false, follow: false } };

  const path = `/projects/${project.slug}`;
  const ogImage = project.imageUrl
    ? { url: project.imageUrl, width: 1600, height: 900, alt: project.title }
    : {
        url: siteSeo.image,
        width: siteSeo.imageWidth,
        height: siteSeo.imageHeight,
        alt: `Portrait of ${profile.name}`
      };

  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      locale: siteSeo.locale,
      siteName: profile.name,
      title: project.title,
      description: project.description,
      url: path,
      publishedTime: project.date,
      images: [ogImage]
    },
    twitter: {
      card: 'summary_large_image',
      title: project.title,
      description: project.description,
      images: [ogImage.url]
    }
  };
}

export default async function ProjectPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const linkCount = (project.liveUrl ? 1 : 0) + project.githubLinks.length;
  const hasLinks = linkCount > 0;
  const hasContributors = project.team.length > 0;
  const hasInstitutions = project.institutions.length > 0;
  const hasTechStack = project.techStack.length > 0;
  const hasTags = project.tags.length > 0;

  const projectUrl = `${siteSeo.siteUrl}/projects/${project.slug}`;
  const projectJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.description,
    url: projectUrl,
    datePublished: project.date,
    author: { '@id': `${siteSeo.siteUrl}/#person` },
    ...(project.imageUrl
      ? { image: new URL(project.imageUrl, siteSeo.siteUrl).toString() }
      : {}),
    ...(project.tags.length > 0 ? { keywords: project.tags.join(', ') } : {})
  };

  return (
    <article className="reading-column">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: escapeScriptJson(JSON.stringify(projectJsonLd))
        }}
      />

      <BackBar href="/projects" label="Projects" meta={project.categories.join(', ')} />

      <header
        className="hero-enter mb-6 sm:mb-7"
        style={{ ['--enter-delay' as string]: '0ms' }}
      >
        <h1 className="text-balance font-heading text-[32px] leading-[1.15] font-[620] tracking-[-0.025em] text-[var(--text-heading)] sm:text-[38px]">
          {project.title}
        </h1>
        <time
          dateTime={project.date}
          className="mt-2.5 block font-body text-[13px] tabular-nums text-[var(--text-nav)]"
        >
          {project.dateLabel}
        </time>
      </header>

      {project.imageUrl && (
        <div
          className="hero-enter relative mb-7 aspect-video w-full overflow-hidden rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-subtle)] sm:mb-8"
          style={{ ['--enter-delay' as string]: '50ms' }}
        >
          <Image
            src={project.imageUrl}
            alt={project.title}
            fill
            preload
            sizes="(max-width: 768px) calc(100vw - 48px), 624px"
            className="object-cover"
          />
        </div>
      )}

      <section
        aria-label="Project overview"
        className="hero-enter mb-11 sm:mb-12"
        style={{ ['--enter-delay' as string]: '100ms' }}
      >
        <p className="text-pretty font-body text-[15.5px] leading-[1.7] text-[var(--text-secondary)] sm:text-[16px] sm:leading-[1.72]">
          {project.description}
        </p>

        {(hasLinks || hasContributors || hasInstitutions) && (
          <dl className="mt-6 space-y-4 sm:mt-7 sm:space-y-3.5">
            {hasLinks && (
              <div className="grid grid-cols-1 gap-y-2 sm:grid-cols-[7.25rem_minmax(0,1fr)] sm:items-start sm:gap-x-5">
                <dt className="font-body text-[13px] font-medium text-[var(--text-nav)] sm:pt-1.5">
                  {linkCount > 1 ? 'Links' : 'Link'}
                </dt>
                <dd className="flex flex-wrap items-center gap-2.5">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tactile-btn inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--accent)] px-3.5 py-2 font-body text-[13.5px] leading-none font-medium text-[var(--accent-fg)] no-underline sm:min-h-8 sm:py-1.5 sm:text-[13px]"
                    >
                      <span>Visit site</span>
                    </a>
                  )}
                  {project.githubLinks.map((link, index) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tactile-btn inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2 font-body text-[13.5px] leading-none font-medium text-[var(--text-heading)] no-underline hover:border-[var(--line-strong)] sm:min-h-8 sm:py-1.5 sm:text-[13px]"
                    >
                      <span className="inline-flex h-[15px] w-[15px] shrink-0 items-center justify-center">
                        <SocialIcon label="GitHub" />
                      </span>
                      <span className="translate-y-[0.5px]">
                        {link.label ??
                          (project.githubLinks.length > 1
                            ? `GitHub ${index + 1}`
                            : 'View on GitHub')}
                      </span>
                    </a>
                  ))}
                </dd>
              </div>
            )}

            {hasContributors && (
              <div className="grid grid-cols-1 gap-y-1.5 sm:grid-cols-[7.25rem_minmax(0,1fr)] sm:items-start sm:gap-x-5">
                <dt className="font-body text-[13px] font-medium text-[var(--text-nav)] sm:pt-[1px]">
                  {project.team.length > 1 ? 'Contributors' : 'Contributor'}
                </dt>
                <dd className="min-w-0">
                  <ul
                    className={
                      project.team.length > 1
                        ? 'grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2'
                        : 'space-y-1'
                    }
                  >
                    {project.team.map((member) => (
                      <li
                        key={member.name}
                        className="min-w-0 font-body text-[14px] leading-[1.55] text-[var(--text-copy)]"
                      >
                        {member.githubUrl ? (
                          <a
                            href={member.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="soft-link inline-flex min-h-9 items-center sm:min-h-0"
                          >
                            {member.name}
                          </a>
                        ) : (
                          <span className="inline-flex min-h-9 items-center text-[var(--text-copy)] sm:min-h-0">
                            {member.name}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}

            {hasInstitutions && (
              <div className="grid grid-cols-1 gap-y-1 sm:grid-cols-[7.25rem_minmax(0,1fr)] sm:items-start sm:gap-x-5">
                <dt className="font-body text-[13px] font-medium text-[var(--text-nav)] sm:pt-[1px]">
                  {project.institutions.length > 1 ? 'Institutions' : 'Institution'}
                </dt>
                <dd className="min-w-0 space-y-1 font-body text-[14px] leading-[1.55] text-[var(--text-copy)]">
                  {project.institutions.map((institution) => (
                    <p key={institution} className="text-pretty">
                      {institution}
                    </p>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        )}
      </section>

      <MarkdownArticle html={project.contentHtml} />

      {(hasTechStack || hasTags) && (
        <aside aria-label="Tech stack and topics" className="mt-14 sm:mt-16">
          <dl className="space-y-5 sm:space-y-4">
            {hasTechStack && (
              <div className="grid grid-cols-1 gap-y-2.5 sm:grid-cols-[7.25rem_minmax(0,1fr)] sm:items-start sm:gap-x-5">
                <dt className="font-body text-[13px] font-medium text-[var(--text-nav)] sm:pt-1">
                  Tech stack
                </dt>
                <dd className="min-w-0">
                  <ul className="flex flex-wrap gap-2">
                    {project.techStack.map((item) => (
                      <li
                        key={item}
                        className="inline-flex max-w-full items-center gap-2 rounded-lg border border-[var(--line-subtle)] bg-[var(--surface-subtle)]/65 px-2.5 py-1 font-body text-[13px] leading-[1.35] text-[var(--text-copy)]"
                      >
                        <TechIcon name={item} />
                        <span className="break-words">{item}</span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}

            {hasTags && (
              <div className="grid grid-cols-1 gap-y-1.5 sm:grid-cols-[7.25rem_minmax(0,1fr)] sm:items-start sm:gap-x-5">
                <dt className="font-body text-[13px] font-medium text-[var(--text-nav)] sm:pt-[1px]">
                  Topics
                </dt>
                <dd className="min-w-0">
                  <ul className="flex flex-wrap gap-x-3.5 gap-y-1.5">
                    {project.tags.map((tag) => (
                      <li
                        key={tag}
                        className="font-body text-[13.5px] leading-[1.45] text-[var(--text-secondary)]"
                      >
                        <span className="text-[var(--text-nav)]/65" aria-hidden="true">
                          #
                        </span>
                        {tag}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        </aside>
      )}
    </article>
  );
}
