import type { Metadata } from 'next';
import { BackBar } from '@/components/back-bar';
import { ProjectCard } from '@/components/project-card';
import { profile } from '@/content/site';
import { getLastUpdated } from '@/lib/git-dates';
import { getPublishedProjects } from '@/lib/projects';

export const metadata: Metadata = {
  title: "What I've built",
  description: `Selected projects built by ${profile.name}.`
};

const GALLERY_IMAGE_SIZES =
  '(max-width: 640px) calc(100vw - 40px), (max-width: 1024px) calc(50vw - 40px), (max-width: 1280px) calc(33.33vw - 38px), 348px';

export default function WorkPage() {
  const projects = getPublishedProjects();
  const updated = getLastUpdated(['src/content/projects']);

  return (
    <article data-wide-page className="w-full">
      <BackBar updated={updated} />

      <header className="mb-8 sm:mb-10">
        <h1 className="font-heading text-[34px] leading-[1.15] font-bold tracking-[-0.03em] text-[var(--text-heading)] sm:text-[38px]">
          What I&apos;ve built
        </h1>
        <p className="mt-2 max-w-xl text-[15px] leading-[1.68] text-[var(--text-secondary)] sm:text-[15.5px] sm:leading-[1.7]">
          Applications, computer vision models, civic portals, and experiments I have built.
        </p>
      </header>

      <div className="work-grid grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.slug}
            project={project}
            preload={index < 4}
            imageSizes={GALLERY_IMAGE_SIZES}
          />
        ))}
      </div>
    </article>
  );
}
