'use client';

import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { ProjectCard, type ProjectCardItem } from '@/components/project-card';
import { sortProjectCategories } from '@/content/site';

const ALL_CATEGORY = 'All';

const GALLERY_IMAGE_SIZES =
  '(max-width: 640px) calc(100vw - 40px), (max-width: 1024px) calc(50vw - 40px), (max-width: 1280px) calc(33.33vw - 38px), 348px';

interface CategoryOption {
  label: string;
  slug: string;
  count: number;
}

function slugifyCategory(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildCategoryOptions(projects: ProjectCardItem[]): CategoryOption[] {
  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const category of project.categories) {
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }
  }

  return [
    { label: ALL_CATEGORY, slug: '', count: projects.length },
    ...sortProjectCategories(counts.keys()).map((label) => ({
      label,
      slug: slugifyCategory(label),
      count: counts.get(label) ?? 0
    }))
  ];
}

function resolveCategoryFromSearch(search: string, options: CategoryOption[]): string {
  const param = new URLSearchParams(search).get('category')?.trim().toLowerCase();
  if (!param) return ALL_CATEGORY;
  const matched = options.find((option) => option.slug === param);
  return matched ? matched.label : ALL_CATEGORY;
}

export function ProjectGallery({
  projects,
  header
}: {
  projects: ProjectCardItem[];
  header: ReactNode;
}) {
  const categories = useMemo(() => buildCategoryOptions(projects), [projects]);
  const [activeCategory, setActiveCategory] = useState<string>(ALL_CATEGORY);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncFromUrl = () => {
      setActiveCategory(resolveCategoryFromSearch(window.location.search, categories));
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, [categories]);

  const handleSelect = (option: CategoryOption) => {
    setActiveCategory(option.label);

    const url = new URL(window.location.href);
    if (option.slug) {
      url.searchParams.set('category', option.slug);
    } else {
      url.searchParams.delete('category');
    }

    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  };

  const filteredProjects = useMemo(
    () =>
      activeCategory === ALL_CATEGORY
        ? projects
        : projects.filter((project) => project.categories.includes(activeCategory)),
    [activeCategory, projects]
  );

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-gallery-card]'));
    if (cards.length === 0) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      for (const card of cards) {
        card.dataset.reveal = 'visible';
      }
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        let batchIndex = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.style.setProperty('--reveal-delay', `${Math.min(batchIndex * 45, 180)}ms`);
          el.dataset.reveal = 'visible';
          observer.unobserve(el);
          batchIndex++;
        }
      },
      { rootMargin: '0px 0px -32px 0px', threshold: 0.05 }
    );

    const viewportCutoff = window.innerHeight * 0.98;
    for (const card of cards) {
      if (card.dataset.reveal === 'visible') continue;
      if (card.getBoundingClientRect().top < viewportCutoff) {
        card.dataset.reveal = 'visible';
      } else {
        card.dataset.reveal = 'pending';
        observer.observe(card);
      }
    }

    return () => observer.disconnect();
  }, [filteredProjects]);

  return (
    <div>
      <header className="mb-7 flex flex-col gap-5 sm:mb-8 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <div className="min-w-0">{header}</div>

        {categories.length > 2 && (
          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex shrink-0 flex-wrap items-center gap-2 lg:justify-end"
          >
            {categories.map((option) => {
              const isActive = option.label === activeCategory;
              return (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleSelect(option)}
                  className={`tactile-btn inline-flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-1.5 font-body text-[13.5px] font-medium leading-none lg:min-h-9 lg:text-[13px] ${
                    isActive
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] shadow-[0_1px_2px_rgba(23,23,21,0.12)] dark:shadow-none'
                      : 'border-[var(--line-subtle)] bg-[var(--surface-subtle)]/65 text-[var(--text-secondary)] hover:border-[var(--line-strong)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-heading)] dark:shadow-[inset_0_1px_0_rgba(240,239,234,0.05)]'
                  }`}
                >
                  <span>{option.label}</span>
                  <span
                    className={`text-[11.5px] font-normal tabular-nums ${
                      isActive ? 'text-[var(--accent-fg)]/75' : 'text-[var(--text-nav)]'
                    }`}
                  >
                    {option.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      <p className="sr-only" aria-live="polite">
        Showing {filteredProjects.length}{' '}
        {activeCategory === ALL_CATEGORY ? '' : `${activeCategory} `}
        {filteredProjects.length === 1 ? 'project' : 'projects'}.
      </p>

      <div
        ref={gridRef}
        className="work-grid grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
      >
        {filteredProjects.map((project, index) => (
          <div key={project.slug} data-gallery-card="" className="gallery-reveal flex">
            <ProjectCard
              project={project}
              loading={index < 2 ? 'eager' : 'lazy'}
              imageSizes={GALLERY_IMAGE_SIZES}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
