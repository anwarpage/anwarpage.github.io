import type { Metadata } from 'next';
import { BackBar } from '@/components/back-bar';
import { buildPageMetadata } from '@/content/seo';
import { mediumProfileUrl, pageIntro, profile } from '@/content/site';
import { getPublishedBlogPosts } from '@/lib/blog';
import { getLastUpdated } from '@/lib/git-dates';

export const metadata: Metadata = buildPageMetadata({
  title: "What I've written",
  description: `Essays by ${profile.name}.`,
  path: '/blog'
});

export default function BlogPage() {
  const posts = getPublishedBlogPosts();
  const updated = getLastUpdated(['src/content/blog']);

  return (
    <article className="reading-column">
      <BackBar updated={updated} />
      <header className="mb-8">
        <h1 className="font-heading text-[34px] leading-[1.15] font-bold tracking-[-0.03em] text-[var(--text-heading)] sm:text-[38px]">
          What I&apos;ve written
        </h1>
        <p className="mt-2 text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
          {pageIntro.blog}
        </p>
      </header>

      <section>
        <h2 className="section-heading mb-5">Essays on Medium</h2>
        <div className="writing-list space-y-5">
          {posts.map((post) => (
            <a
              key={post.slug}
              href={post.mediumUrl ?? mediumProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="writing-row group grid grid-cols-1 gap-1.5 rounded-lg py-1 no-underline sm:grid-cols-[7.25rem_minmax(0,1fr)] sm:items-baseline sm:gap-6"
            >
              <div className="flex items-baseline justify-between gap-3 font-body text-[12.5px] tabular-nums text-[var(--text-nav)] transition-colors duration-200 group-hover:text-[var(--text-secondary)] sm:flex-col sm:items-start sm:gap-1">
                <time dateTime={post.date}>{post.fullDateLabel}</time>
                <span className="text-[12px]">{post.readTime}</span>
              </div>

              <div className="min-w-0">
                <h3 className="text-pretty font-heading text-[16.5px] leading-[1.35] font-semibold tracking-[-0.02em] text-[var(--text-heading)] sm:text-[17px]">
                  <span className="decoration-[var(--line-strong)] decoration-1 underline-offset-[0.22em] group-hover:underline">
                    {post.title}
                  </span>
                </h3>
                <p className="mt-1.5 text-pretty font-body text-[14.5px] leading-[1.62] text-[var(--text-secondary)]">
                  {post.description}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>
    </article>
  );
}
