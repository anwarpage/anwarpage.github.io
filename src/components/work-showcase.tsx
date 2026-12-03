import Image from 'next/image';
import Link from 'next/link';

export interface ShowcaseProject {
  slug: string;
  title: string;
  shortTitle: string;
  year: string;
  date: string;
  category: string;
  shortType: string;
  description: string;
  imageUrl: string | null;
  liveUrl: string | null;
  techStack: string[];
}

const CURATED_DEFAULT_SLUGS = [
  'phishtrace',
  'sikopling',
  'neurascan',
  'rupiah-denomination'
];

export function WorkShowcase({ projects }: { projects: ShowcaseProject[] }) {
  const featuredCards = CURATED_DEFAULT_SLUGS.map((slug) =>
    projects.find((item) => item.slug === slug)
  ).filter((item): item is ShowcaseProject => Boolean(item));

  return (
    <div>
      {/* Header */}
      <div className="mb-5 flex items-baseline gap-3">
        <h2 id="project-heading" className="section-heading">
          Selected work
        </h2>
        <Link
          href="/work"
          className="group inline-flex items-center gap-1 font-body text-[13px] text-[var(--text-nav)] no-underline transition-colors hover:text-[var(--text-heading)]"
        >
          <span className="tabular-nums">All {projects.length} projects</span>
          <span
            aria-hidden="true"
            className="transition-transform duration-150 group-hover:translate-x-0.5"
          >
            →
          </span>
        </Link>
      </div>

      {/* Featured visual case-study cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {featuredCards.map((project) => (
          <Link
            key={project.slug}
            href={`/${project.slug}`}
            className="tactile-card group flex flex-col overflow-hidden rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-subtle)] no-underline"
          >
            {project.imageUrl && (
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg)]">
                <Image
                  src={project.imageUrl}
                  alt={project.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 344px"
                  className="object-cover transition-transform duration-500 ease-[var(--ease-ui)] group-hover:scale-[1.025]"
                />
              </div>
            )}

            <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 font-body text-[12px] text-[var(--text-nav)]">
                    <span className="rounded-md border border-[var(--line-subtle)] bg-[var(--bg)] px-2 py-0.5 font-medium text-[var(--text-secondary)]">
                      {project.shortType}
                    </span>
                    <time dateTime={project.date} className="tabular-nums">
                      {project.year}
                    </time>
                  </div>

                  <span
                    aria-hidden="true"
                    className="font-body text-[13px] text-[var(--text-nav)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-heading)]"
                  >
                    ↗
                  </span>
                </div>

                <h3 className="mt-2.5 font-heading text-[17.5px] leading-[1.3] font-semibold tracking-[-0.02em] text-[var(--text-heading)]">
                  {project.shortTitle}
                </h3>

                <p className="mt-1.5 line-clamp-2 text-pretty font-body text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                  {project.description}
                </p>
              </div>

              {project.techStack.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.techStack.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[var(--line-subtle)] bg-[var(--bg)] px-2 py-0.5 font-body text-[11.5px] text-[var(--text-nav)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
