import Link from 'next/link';
import { ProjectCard, type ProjectCardItem } from '@/components/project-card';

const categoryListFormatter = new Intl.ListFormat('en', {
  style: 'long',
  type: 'conjunction'
});

function formatCategoryList(categories: readonly string[]): string {
  return categoryListFormatter.format(
    categories.map((cat) => (cat === 'Machine Learning' ? 'ML' : cat))
  );
}

export function WorkShowcase({
  projects,
  totalCount,
  remainingCategories = []
}: {
  projects: ProjectCardItem[];
  totalCount: number;
  remainingCategories?: readonly string[];
}) {
  if (projects.length === 0) return null;

  const remainingCount = Math.max(0, totalCount - projects.length);
  const categorySummary = formatCategoryList(remainingCategories);
  const remainingText = categorySummary
    ? `${remainingCount} more across ${categorySummary}`
    : `${remainingCount} more in the archive`;

  return (
    <div>
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 id="project-heading" className="section-heading">
          Selected work
        </h2>
        {remainingCount > 0 && (
          <p className="font-body text-[13px] tabular-nums text-[var(--text-nav)]">
            {projects.length} of {totalCount}
          </p>
        )}
      </div>

      {/* Crafted 2x2 equal-proportion grid */}
      <div className="work-grid grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
        {projects.map((project, index) => (
          <ProjectCard key={project.slug} project={project} preload={index < 2} />
        ))}
      </div>

      {remainingCount > 0 && (
        <Link
          href="/projects"
          className="work-card group mt-4 flex min-h-11 w-full flex-col gap-0.5 rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-subtle)] px-4 py-3.5 no-underline sm:flex-row sm:items-center sm:justify-between sm:gap-4"
        >
          <span className="font-heading text-[15.5px] font-semibold tracking-[-0.02em] text-[var(--text-heading)] decoration-[var(--line-strong)] decoration-1 underline-offset-[0.22em] group-hover:underline">
            Browse all {totalCount} projects
          </span>
          <span className="font-body text-[13px] tabular-nums text-[var(--text-secondary)] transition-colors duration-200 group-hover:text-[var(--text-heading)]">
            {remainingText}
          </span>
        </Link>
      )}
    </div>
  );
}
