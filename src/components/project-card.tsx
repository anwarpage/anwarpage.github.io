import Image from 'next/image';
import Link from 'next/link';

export interface ProjectCardItem {
  slug: string;
  title: string;
  shortTitle: string;
  year: string;
  date: string;
  categories: string[];
  description: string;
  imageUrl: string | null;
}

export function ProjectCard({
  project,
  loading = 'lazy',
  imageSizes = '(max-width: 640px) calc(100vw - 48px), 288px'
}: {
  project: ProjectCardItem;
  loading?: 'lazy' | 'eager';
  imageSizes?: string;
}) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      prefetch={false}
      className="work-card group flex w-full flex-col rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-subtle)] p-2 no-underline"
    >
      {project.imageUrl && (
        <div className="relative aspect-video w-full overflow-hidden rounded-[10px] border border-[var(--line-subtle)] bg-[var(--bg)]">
          <Image
            src={project.imageUrl}
            alt={project.title}
            fill
            loading={loading}
            decoding="async"
            sizes={imageSizes}
            className="work-card-img object-cover group-hover:scale-[1.025]"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between px-2.5 pt-3.5 pb-2 sm:px-2 sm:pt-3 sm:pb-1.5">
        <div>
          <h3 className="font-heading text-[17px] leading-[1.3] font-[550] tracking-[-0.015em] text-[var(--text-heading)] sm:text-[16.5px]">
            {project.shortTitle}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-pretty font-body text-[14px] leading-[1.58] text-[var(--text-secondary)]">
            {project.description}
          </p>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-3 font-body text-[12.5px] text-[var(--text-nav)] sm:text-[12px]">
          <span className="truncate">{project.categories.join(', ')}</span>
          <time dateTime={project.date} className="shrink-0 tabular-nums">
            {project.year}
          </time>
        </div>
      </div>
    </Link>
  );
}
