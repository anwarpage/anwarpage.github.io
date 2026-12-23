import Link from 'next/link';
import { ProjectCard, type ProjectCardItem } from '@/components/project-card';

export function WorkShowcase({
  projects,
  totalCount
}: {
  projects: ProjectCardItem[];
  totalCount: number;
}) {
  if (projects.length === 0) return null;

  return (
    <div>
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 id="project-heading" className="section-heading">
          Selected work
        </h2>
        {totalCount > projects.length && (
          <Link
            href="/projects"
            className="soft-link -my-2.5 shrink-0 py-2.5 font-body text-[14px] tabular-nums sm:my-0 sm:py-0"
          >
            All {totalCount} projects
          </Link>
        )}
      </div>

      {/* Crafted 2x2 equal-proportion grid */}
      <div className="work-grid grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </div>
  );
}
