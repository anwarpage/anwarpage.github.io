import Link from 'next/link';
import { ProjectCard, type ProjectCardItem } from '@/components/project-card';

export type ShowcaseProject = ProjectCardItem;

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
          <ProjectCard key={project.slug} project={project} preload={index < 2} />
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
