import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BackBar } from '@/components/back-bar';
import { StaticRedirect } from '@/components/static-redirect';
import { getProjectSummaryBySlug, getPublishedProjects } from '@/lib/projects';

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectSummaryBySlug(slug);
  if (!project) return { title: 'Not Found', robots: { index: false, follow: false } };
  return {
    title: project.title,
    alternates: { canonical: `/projects/${project.slug}` },
    robots: { index: false, follow: true }
  };
}

export default async function LegacyProjectRedirectPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectSummaryBySlug(slug);
  if (!project) notFound();

  const target = `/projects/${project.slug}`;

  return (
    <div className="reading-column py-16">
      <meta httpEquiv="refresh" content={`0;url=${target}`} />
      <StaticRedirect to={target} />
      <BackBar href="/projects" label="Projects" />
      <h1 className="font-heading text-[28px] leading-[1.2] font-[620] tracking-[-0.025em] text-[var(--text-heading)]">
        Redirecting to {project.shortTitle}…
      </h1>
      <p className="mt-2 text-[15px] text-[var(--text-secondary)]">
        This project now lives at{' '}
        <Link href={target} className="soft-link text-[var(--text-heading)]">
          {target}
        </Link>
        .
      </p>
    </div>
  );
}
