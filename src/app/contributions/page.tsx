import type { Metadata } from 'next';
import { BackBar } from '@/components/back-bar';
import { ContributionPhotos, ContributionPoints } from '@/components/contribution-entry';
import { buildPageMetadata } from '@/content/seo';
import {
  contributionsQuote,
  experiences,
  formatDateRange,
  honors,
  organizations,
  type ContributionEntry,
  type HonorEntry
} from '@/content/contributions';
import { pageIntro, profile } from '@/content/site';
import { getLastUpdated } from '@/lib/git-dates';

export const metadata: Metadata = buildPageMetadata({
  title: "Where I've contributed",
  description: `Work experience, organizations, volunteering, and honors of ${profile.name}.`,
  path: '/contributions'
});

function ContributionItem({
  item,
  preloadPhotos = false,
  defaultExpanded = false
}: {
  item: ContributionEntry;
  preloadPhotos?: boolean;
  defaultExpanded?: boolean;
}) {
  const { period, duration } = formatDateRange(item.start, item.end);
  const place =
    item.location && item.workMode
      ? `${item.location} (${item.workMode})`
      : item.location || item.workMode;

  return (
    <li>
      <h3 className="text-pretty font-heading text-[16.5px] leading-[1.35] font-[550] tracking-[-0.015em] text-[var(--text-heading)]">
        {item.role}
      </h3>

      <p className="mt-0.5 font-body text-[14.5px] leading-[1.45] font-medium text-[var(--text-copy)]">
        {item.employmentType ? `${item.org}, ${item.employmentType}` : item.org}
      </p>

      <p className="mt-0.5 font-body text-[13px] leading-[1.45] tabular-nums text-[var(--text-nav)]">
        {duration ? `${period} (${duration})` : period}
      </p>

      {place && (
        <p className="mt-0.5 font-body text-[13px] leading-[1.45] text-[var(--text-nav)]">
          {place}
        </p>
      )}

      <ContributionPoints points={item.points} defaultExpanded={defaultExpanded} />
      <ContributionPhotos photos={item.photos} preload={preloadPhotos} />
    </li>
  );
}

function HonorItem({ item }: { item: HonorEntry }) {
  return (
    <li>
      <h3 className="text-pretty font-heading text-[16.5px] leading-[1.35] font-[550] tracking-[-0.015em] text-[var(--text-heading)]">
        {item.title}
      </h3>

      <p className="mt-0.5 font-body text-[14.5px] leading-[1.45] font-medium text-[var(--text-copy)]">
        {item.issuer}
      </p>

      <p className="mt-0.5 font-body text-[13px] leading-[1.45] tabular-nums text-[var(--text-nav)]">
        {item.year}
      </p>

      <ContributionPoints points={item.points} />
      <ContributionPhotos photos={item.photos} />
    </li>
  );
}

export default function ContributionsPage() {
  const updated = getLastUpdated(['src/content/contributions.ts']);

  return (
    <article className="reading-column">
      <BackBar updated={updated} />
      <header className="hero-enter mb-10" style={{ ['--enter-delay' as string]: '0ms' }}>
        <h1 className="font-heading text-[34px] leading-[1.15] font-[620] tracking-[-0.025em] text-[var(--text-heading)] sm:text-[38px]">
          Where I&apos;ve contributed
        </h1>
        <p className="mt-2 text-pretty text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
          {pageIntro.contributions}
        </p>
      </header>

      <section aria-labelledby="experience-heading">
        <h2 id="experience-heading" className="section-heading mb-5">
          Experience
        </h2>
        <ol className="flex flex-col gap-9 sm:gap-10">
          {experiences.map((item, index) => (
            <ContributionItem
              key={`${item.org}-${item.start}`}
              item={item}
              preloadPhotos={index === 0}
              defaultExpanded={index === 0}
            />
          ))}
        </ol>
      </section>

      {organizations.length > 0 && (
        <section aria-labelledby="organizations-heading" className="mt-14 sm:mt-16">
          <h2 id="organizations-heading" className="section-heading mb-5">
            Organizations &amp; Volunteering
          </h2>
          <ol className="flex flex-col gap-9 sm:gap-10">
            {organizations.map((item) => (
              <ContributionItem key={`${item.org}-${item.start}`} item={item} />
            ))}
          </ol>
        </section>
      )}

      {honors.length > 0 && (
        <section aria-labelledby="honors-heading" className="mt-14 sm:mt-16">
          <h2 id="honors-heading" className="section-heading mb-5">
            Honors &amp; Awards
          </h2>
          <ol className="flex flex-col gap-9 sm:gap-10">
            {honors.map((item) => (
              <HonorItem key={`${item.title}-${item.year}`} item={item} />
            ))}
          </ol>
        </section>
      )}

      <figure className="mt-14 rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-subtle)] px-6 py-7 sm:mt-16 sm:px-8 sm:py-8">
        <blockquote className="font-script text-[25px] leading-[1.48] text-[var(--text-heading)] sm:text-[29px]">
          <p className="text-pretty">
            &ldquo;{contributionsQuote.lines[0]}
            <br className="hidden sm:inline" /> {contributionsQuote.lines[1]}&rdquo;
          </p>
        </blockquote>

        <figcaption className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-body text-[11.5px] text-[var(--text-nav)]">
          <span>{contributionsQuote.author}</span>
          <span className="text-[var(--text-nav)]/70">{contributionsQuote.source}</span>
        </figcaption>
      </figure>
    </article>
  );
}
