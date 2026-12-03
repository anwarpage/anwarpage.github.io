import Image from 'next/image';
import Link from 'next/link';
import { SocialIcon } from '@/components/social-icon';
import { ThemeSwitch } from '@/components/theme-switch';
import { WorkShowcase } from '@/components/work-showcase';
import { bioCopy, contentNavLinks, mediumProfileUrl, profile, socialLinks } from '@/content/site';
import { getPublishedBlogPosts } from '@/lib/blog';
import { getPublishedProjects } from '@/lib/projects';

export default function HomePage() {
  const projects = getPublishedProjects();
  const posts = getPublishedBlogPosts();
  const avatar = bioCopy.portraits[0];

  return (
    <article className="w-full">
      {/* Minimal top utility bar */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-baseline gap-3 font-body text-[13px] text-[var(--text-nav)]">
          <span className="font-medium text-[var(--text-heading)]">@{profile.handle}</span>
          <span className="tabular-nums">
            Indonesia<span className="hidden sm:inline"> ({profile.timezone})</span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeSwitch />
        </div>
      </header>

      {/* Hero: Builder identity, factual bio, affiliations & social pills */}
      <section aria-labelledby="hero-heading" className="mt-10 sm:mt-14">
        <div
          className="hero-enter flex items-center gap-4"
          style={{ ['--enter-delay' as string]: '0ms' }}
        >
          <Link
            href="/about"
            aria-label={`About ${profile.name}`}
            className="group relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-subtle)] sm:h-16 sm:w-16"
          >
            <Image
              src={avatar.src}
              alt={avatar.alt}
              fill
              preload
              sizes="64px"
              className="object-cover transition-transform duration-500 ease-[var(--ease-ui)] group-hover:scale-[1.04]"
            />
          </Link>

          <div className="min-w-0">
            <h1
              id="hero-heading"
              className="font-heading text-[24px] leading-[1.16] font-bold tracking-[-0.03em] text-[var(--text-heading)] sm:text-[28px]"
            >
              {profile.name}
            </h1>
            <p className="mt-0.5 font-body text-[14px] leading-[1.45] text-[var(--text-secondary)] sm:text-[14.5px]">
              Machine Learning &amp; Software Engineer
            </p>
          </div>
        </div>

        <div
          className="hero-enter mt-6 space-y-4 text-[15.5px] leading-[1.72] text-[var(--text-copy)]"
          style={{ ['--enter-delay' as string]: '70ms' }}
        >
          <p className="text-pretty">
            I build computer vision models, data pipelines, and practical software for concrete
            local problems. I am a final-year{' '}
            <Link href="/about" className="soft-link font-medium text-[var(--text-heading)]">
              Information Technology student
            </Link>{' '}
            (GPA 3.90 / 4.00) at Universitas Islam Negeri Antasari Banjarmasin, guided by{' '}
            <Link href="/beliefs" className="soft-link font-medium text-[var(--text-heading)]">
              what I believe
            </Link>{' '}
            about keeping systems small and reliable.
          </p>

          <p className="text-pretty">
            My{' '}
            <Link href="/work" className="soft-link font-medium text-[var(--text-heading)]">
              shipped projects
            </Link>{' '}
            include a 2,877-image Indonesian Rupiah banknote detector for visually impaired users,
            brain MRI tumor segmentation, provincial permitting portals, and offline-ready mobile
            apps. I also publish{' '}
            <Link href="/writing" className="soft-link font-medium text-[var(--text-heading)]">
              field notes
            </Link>{' '}
            on machine learning and infrastructure trade-offs.
          </p>
        </div>

        {/* Quick section links */}
        <nav
          aria-label="Explore"
          className="hero-enter mt-5 flex flex-wrap items-center gap-2"
          style={{ ['--enter-delay' as string]: '110ms' }}
        >
          {contentNavLinks
            .filter((item) => item.slug !== 'contact')
            .map((item) => (
              <Link
                key={item.slug}
                href={`/${item.slug}`}
                className="tactile-btn group inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-subtle)] bg-[var(--bg)] px-3 py-1.5 font-body text-[13px] font-medium text-[var(--text-copy)] no-underline hover:border-[var(--line-strong)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-heading)]"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5 shrink-0 text-[var(--text-nav)] transition-colors group-hover:text-[var(--text-heading)]"
                  aria-hidden="true"
                >
                  <polyline points="15 10 20 15 15 20" />
                  <path d="M4 4v7a4 4 0 0 0 4 4h12" />
                </svg>
                <span>{item.label}</span>
              </Link>
            ))}
        </nav>

        {/* Compact tactile action & social pills */}
        <div
          className="hero-enter mt-5 flex flex-wrap items-center gap-1.5"
          style={{ ['--enter-delay' as string]: '160ms' }}
        >
          <a
            href={`mailto:${profile.email}`}
            className="tactile-btn inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-body text-[12.5px] font-medium text-[var(--accent-fg)] no-underline"
          >
            <span>Send an email</span>
          </a>

          {socialLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="tactile-btn group inline-flex items-center gap-1.5 rounded-full border border-[var(--line-subtle)] bg-[var(--bg)] px-3 py-1.5 font-body text-[12.5px] font-medium text-[var(--text-copy)] no-underline hover:border-[var(--line-strong)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-heading)]"
            >
              <SocialIcon label={link.label} />
              <span>{link.label}</span>
            </a>
          ))}
        </div>
      </section>

      {/* Selected Work: 2x2 visual case studies */}
      <section aria-labelledby="project-heading" className="mt-16 sm:mt-20">
        <WorkShowcase projects={projects} />
      </section>

      {/* Writing */}
      <section aria-labelledby="writing-heading" className="mt-16 sm:mt-20">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 id="writing-heading" className="section-heading">
            Writing
          </h2>
          <Link
            href="/writing"
            className="group inline-flex shrink-0 items-center gap-1 font-body text-[13px] text-[var(--text-nav)] no-underline transition-colors hover:text-[var(--text-heading)]"
          >
            <span>All writing</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-150 group-hover:translate-x-0.5"
            >
              →
            </span>
          </Link>
        </div>

        <div className="space-y-3">
          {posts.map((post) => (
            <a
              key={post.slug}
              href={post.mediumUrl ?? mediumProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tactile-card group grid grid-cols-1 gap-2 rounded-2xl border border-[var(--line-subtle)] bg-[var(--bg)] p-4 no-underline hover:bg-[var(--surface-subtle)] sm:grid-cols-[7.5rem_minmax(0,1fr)_auto] sm:items-start sm:gap-6 sm:p-5"
            >
              <div className="flex items-center gap-2 sm:flex-col sm:items-start sm:gap-1.5">
                <time
                  dateTime={post.date}
                  className="font-body text-[12.5px] tabular-nums text-[var(--text-nav)]"
                >
                  {post.dateLabel}
                </time>
                <span className="rounded-md border border-[var(--line-subtle)] bg-[var(--surface-subtle)] px-2 py-0.5 font-body text-[11px] font-medium text-[var(--text-secondary)]">
                  {post.shortType}
                </span>
              </div>

              <div className="min-w-0">
                <h3 className="text-pretty font-heading text-[16.5px] leading-[1.35] font-semibold tracking-[-0.02em] text-[var(--text-heading)] sm:text-[17.5px]">
                  {post.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-pretty font-body text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                  {post.description}
                </p>
              </div>

              <span
                aria-hidden="true"
                className="hidden pt-0.5 font-body text-[13px] text-[var(--text-nav)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-heading)] sm:inline-block"
              >
                ↗
              </span>
            </a>
          ))}
        </div>
      </section>
    </article>
  );
}
