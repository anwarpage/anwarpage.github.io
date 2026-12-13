import type { Metadata } from 'next';
import { BackBar } from '@/components/back-bar';
import type { ProjectCardItem } from '@/components/project-card';
import { ProjectGallery } from '@/components/project-gallery';
import { buildPageMetadata } from '@/content/seo';
import { pageIntro, profile } from '@/content/site';
import { getLastUpdated } from '@/lib/git-dates';
import { getPublishedProjects } from '@/lib/projects';

export const metadata: Metadata = buildPageMetadata({
  title: "What I've built",
  description: `Selected projects built by ${profile.name}.`,
  path: '/projects'
});

export default function ProjectsPage() {
  const projects: ProjectCardItem[] = getPublishedProjects().map(
    ({ slug, title, shortTitle, year, date, categories, description, imageUrl }) => ({
      slug,
      title,
      shortTitle,
      year,
      date,
      categories,
      description,
      imageUrl
    })
  );
  const updated = getLastUpdated(['src/content/projects']);

  return (
    <article data-wide-page className="w-full">
      <BackBar updated={updated} />

      <ProjectGallery
        projects={projects}
        header={
          <>
            <h1 className="font-heading text-[34px] leading-[1.15] font-[620] tracking-[-0.025em] text-[var(--text-heading)] sm:text-[38px]">
              What I&apos;ve built
            </h1>
            <p className="mt-2 max-w-xl text-[15px] leading-[1.68] text-[var(--text-secondary)] sm:text-[15.5px] sm:leading-[1.7]">
              {pageIntro.projects}
            </p>
          </>
        }
      />
    </article>
  );
}
