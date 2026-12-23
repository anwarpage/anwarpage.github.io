import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { CopyEmailButton } from '@/components/copy-email-button';
import type { ProjectCardItem } from '@/components/project-card';
import { SocialIcon } from '@/components/social-icon';
import { ThemeSwitch } from '@/components/theme-switch';
import { WorkShowcase } from '@/components/work-showcase';
import { siteSeo } from '@/content/seo';
import {
  contentNavLinks,
  homePage,
  mediumProfileUrl,
  profile,
  socialLinks,
  sortProjectCategories
} from '@/content/site';
import { getPublishedBlogPosts } from '@/lib/blog';
import { getPublishedProjects } from '@/lib/projects';

export const metadata: Metadata = {
  title: { absolute: siteSeo.defaultTitle },
  description: siteSeo.description,
  alternates: { canonical: '/' }
};

export default function HomePage() {
  const projects = getPublishedProjects();
  const featuredProjects: ProjectCardItem[] = homePage.featuredProjectSlugs
    .map((slug) => projects.find((item) => item.slug === slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map(({ slug, title, shortTitle, year, date, categories, description, imageUrl }) => ({
      slug,
      title,
      shortTitle,
      year,
      date,
      categories,
      description,
      imageUrl
    }));
  const featuredSlugSet = new Set(featuredProjects.map((item) => item.slug));
  const remainingProjects = projects.filter((item) => !featuredSlugSet.has(item.slug));
  const remainingCategories = sortProjectCategories(
    remainingProjects.flatMap((item) => item.categories)
  );
  const exploreLinks = contentNavLinks.filter((item) => item.slug !== 'about');
  const posts = getPublishedBlogPosts();
  const { avatar } = homePage;

  return (
    <article className="w-full">
      {/* Minimal top utility bar */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-baseline gap-3 font-body text-[13px] text-[var(--text-nav)]">
          <span className="font-medium text-[var(--text-heading)]">@{profile.handle}</span>
          <span className="tabular-nums">
            {profile.location}
            <span className="hidden sm:inline"> ({profile.timezone})</span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeSwitch />
        </div>
      </header>

      {/* Hero: Builder identity, factual bio, directory & contact */}
      <section aria-labelledby="hero-heading" className="mt-9 sm:mt-14">
        <div
          className="hero-enter flex items-center gap-4"
          style={{ ['--enter-delay' as string]: '0ms' }}
        >
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-subtle)] sm:h-16 sm:w-16">
            <Image
              src={avatar.src}
              alt={avatar.alt}
              fill
              preload
              fetchPriority="high"
              sizes="64px"
              className="object-cover"
            />
          </div>

          <div className="min-w-0">
            <h1
              id="hero-heading"
              className="font-heading text-[24px] leading-[1.16] font-[620] tracking-[-0.025em] text-[var(--text-heading)] sm:text-[28px]"
            >
              {profile.name}
            </h1>
            <p className="mt-0.5 font-body text-[14px] leading-[1.45] text-[var(--text-secondary)] sm:text-[14.5px]">
              {profile.role}
            </p>
          </div>
        </div>

        <div
          className="hero-enter mt-6 space-y-3.5 text-[15px] leading-[1.68] text-[var(--text-copy)] sm:space-y-4 sm:text-[15.5px] sm:leading-[1.72]"
          style={{ ['--enter-delay' as string]: '120ms' }}
        >
          {homePage.introParagraphs.map((paragraph, index) => {
            const isLast = index === homePage.introParagraphs.length - 1;
            return (
              <p key={index} className="text-pretty">
                {paragraph}
                {isLast && (
                  <>
                    {' '}
                    <Link
                      href="/about"
                      className="soft-link whitespace-nowrap font-medium text-[var(--text-heading)]"
                    >
                      {homePage.aboutCtaLabel}
                    </Link>
                    .
                  </>
                )}
              </p>
            );
          })}
        </div>

        {/* 2-column editorial directory on desktop; compact action bar + inset grouped surface on mobile */}
        <div
          className="hero-enter mt-7 grid grid-cols-1 gap-6 sm:mt-8 sm:grid-cols-2 sm:gap-4"
          style={{ ['--enter-delay' as string]: '240ms' }}
        >
          <nav aria-labelledby="explore-label" className="order-last sm:order-none">
            <p
              id="explore-label"
              className="mb-2 font-body text-[13px] font-medium text-[var(--text-nav)] sm:mb-2.5"
            >
              Explore
            </p>
            <ul className="dir-list grid grid-cols-2 gap-2 sm:block sm:space-y-0.5">
              {exploreLinks.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/${item.slug}`}
                      className="dir-link group flex h-full min-h-11 w-full items-center rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-subtle)] px-3 py-2 font-body text-[13.5px] font-medium text-[var(--text-copy)] no-underline active:border-[var(--line-strong)] hover:text-[var(--text-heading)] sm:inline-flex sm:h-auto sm:min-h-0 sm:w-auto sm:rounded sm:border-0 sm:bg-transparent sm:px-0 sm:py-1 sm:text-[14.5px] sm:font-normal"
                    >
                      <span className="leading-[1.35] decoration-[var(--line-strong)] decoration-1 underline-offset-[0.22em] group-hover:underline">
                        {item.label}
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>

          <div aria-labelledby="connect-label" className="order-first sm:order-none">
            <p
              id="connect-label"
              className="sr-only mb-3 font-body text-[13px] font-medium text-[var(--text-nav)] sm:not-sr-only"
            >
              Connect
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:block">
              <CopyEmailButton email={profile.email} />

              <ul className="dir-list inline-flex h-10 items-center rounded-full border border-[var(--line-subtle)] bg-[var(--surface-subtle)] px-1 sm:mt-3.5 sm:grid sm:h-auto sm:grid-cols-2 sm:gap-x-4 sm:gap-y-0.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0">
                {socialLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.label}
                      className="dir-link group inline-flex h-8 w-9 items-center justify-center rounded-full font-body text-[14px] text-[var(--text-copy)] no-underline active:bg-[var(--bg)] hover:text-[var(--text-heading)] sm:h-auto sm:w-auto sm:justify-start sm:gap-2 sm:rounded sm:py-1 sm:active:bg-transparent"
                    >
                      <SocialIcon label={link.label} />
                      <span className="sr-only decoration-[var(--line-strong)] decoration-1 underline-offset-[0.22em] group-hover:underline sm:not-sr-only">
                        {link.label}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Selected Work: Crafted 2x2 equal grid */}
      <section
        aria-labelledby="project-heading"
        className="hero-enter mt-14 sm:mt-20"
        style={{ ['--enter-delay' as string]: '360ms' }}
      >
        <WorkShowcase
          projects={featuredProjects}
          totalCount={projects.length}
          remainingCategories={remainingCategories}
        />
      </section>

      {/* Writing */}
      <section
        aria-labelledby="writing-heading"
        className="hero-enter mt-14 sm:mt-20"
        style={{ ['--enter-delay' as string]: '460ms' }}
      >
        <h2 id="writing-heading" className="section-heading mb-5">
          Writing
        </h2>

        <div className="writing-list space-y-6 sm:space-y-5">
          {posts.slice(0, homePage.maxWritingPosts).map((post) => (
            <a
              key={post.slug}
              href={post.mediumUrl ?? mediumProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="writing-row group grid grid-cols-1 gap-2 rounded-lg py-1.5 no-underline active:opacity-70 sm:grid-cols-[7.25rem_minmax(0,1fr)] sm:items-baseline sm:gap-6 sm:py-1 sm:active:opacity-100"
            >
              <div className="flex items-baseline justify-between gap-3 font-body text-[12.5px] tabular-nums text-[var(--text-nav)] transition-colors duration-200 group-hover:text-[var(--text-secondary)] sm:flex-col sm:items-start sm:gap-1">
                <time dateTime={post.date}>{post.fullDateLabel}</time>
                <span className="text-[12px]">{post.readTime}</span>
              </div>

              <div className="min-w-0">
                <h3 className="text-pretty font-heading text-[16.5px] leading-[1.35] font-[550] tracking-[-0.015em] text-[var(--text-heading)] sm:text-[17px]">
                  <span className="decoration-[var(--line-strong)] decoration-1 underline-offset-[0.22em] group-hover:underline">
                    {post.title}
                  </span>
                </h3>
                <p className="mt-1.5 text-pretty font-body text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                  {post.description}
                </p>
              </div>
            </a>
          ))}
        </div>

        {posts.length > homePage.maxWritingPosts && (
          <p className="mt-4 font-body text-[14px] text-[var(--text-secondary)] sm:mt-5">
            <Link
              href="/blog"
              className="soft-link inline-flex min-h-11 items-center tabular-nums sm:min-h-0"
            >
              View all {posts.length} essays
            </Link>
          </p>
        )}
      </section>
    </article>
  );
}
