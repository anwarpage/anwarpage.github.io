import Image from 'next/image';
import Link from 'next/link';

export interface ShowcaseProject {
  slug: string;
  title: string;
  shortTitle: string;
  year: string;
  date: string;
  category: string;
  description: string;
  imageUrl: string | null;
}

export function WorkShowcase({
  projects,
  totalCount
}: {
  projects: ShowcaseProject[];
  totalCount: number;
}) {
  if (projects.length === 0) return null;

  return (
    <div>
      <h2 id="project-heading" className="section-heading mb-5">
        Selected work
      </h2>

      {/* Crafted 2x2 equal-proportion grid */}
      <div className="work-grid grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
        {projects.map((project, index) => (
          <Link
            key={project.slug}
            href={`/${project.slug}`}
            className="work-card group flex flex-col rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-subtle)] p-2 no-underline"
          >
            {project.imageUrl && (
              <div className="relative aspect-video w-full overflow-hidden rounded-[10px] border border-[var(--line-subtle)] bg-[var(--bg)]">
                <Image
                  src={project.imageUrl}
                  alt={project.title}
                  fill
                  preload={index < 2}
                  sizes="(max-width: 640px) calc(100vw - 48px), 288px"
                  className="work-card-img object-cover group-hover:scale-[1.025]"
                />
              </div>
            )}

            <div className="flex flex-1 flex-col justify-between px-2.5 pt-3.5 pb-2 sm:px-2 sm:pt-3 sm:pb-1.5">
              <div>
                <h3 className="font-heading text-[17px] leading-[1.3] font-semibold tracking-[-0.02em] text-[var(--text-heading)] sm:text-[16.5px]">
                  {project.shortTitle}
                </h3>

                <p className="mt-1.5 line-clamp-2 text-pretty font-body text-[14px] leading-[1.58] text-[var(--text-secondary)]">
                  {project.description}
                </p>
              </div>

              <div className="mt-3.5 flex items-center justify-between gap-3 font-body text-[12.5px] text-[var(--text-nav)] sm:text-[12px]">
                <span className="truncate">{project.category}</span>
                <time dateTime={project.date} className="shrink-0 tabular-nums">
                  {project.year}
                </time>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {totalCount > projects.length && (
        <p className="mt-3 font-body text-[14px] text-[var(--text-secondary)] sm:mt-5">
          <Link
            href="/work"
            className="soft-link inline-flex min-h-11 items-center tabular-nums sm:min-h-0"
          >
            View all {totalCount} projects
          </Link>
        </p>
      )}
    </div>
  );
}
