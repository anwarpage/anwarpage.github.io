'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import type { ContributionPhoto } from '@/content/contributions';

const SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' '
]);

export function ContributionPoints({
  points,
  defaultExpanded = false
}: {
  points: readonly string[];
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const panelId = useId();

  if (points.length === 0) return null;

  const [leadPoint, ...extraPoints] = points;
  const hasMore = extraPoints.length > 0;

  return (
    <div className="mt-3">
      <ul className="square-list text-pretty text-[15px] leading-[1.68] text-[var(--text-copy)] sm:text-[15.5px] sm:leading-[1.7]">
        <li>{leadPoint}</li>
      </ul>

      {hasMore && (
        <>
          <div
            id={panelId}
            data-open={expanded ? 'true' : 'false'}
            inert={!expanded}
            className="disclosure-panel"
          >
            <div className="disclosure-inner">
              <ul className="square-list flex flex-col gap-1.5 pt-1.5 text-pretty text-[15px] leading-[1.68] text-[var(--text-copy)] sm:text-[15.5px] sm:leading-[1.7]">
                {extraPoints.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </div>

          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() => setExpanded((prev) => !prev)}
            className="group inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded font-body text-[13.5px] font-medium text-[var(--text-nav)] transition-colors duration-150 hover:text-[var(--text-heading)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-heading)] sm:mt-2 sm:min-h-0"
          >
            <span className="underline decoration-[var(--line-strong)] decoration-1 underline-offset-[0.22em] transition-colors duration-150 group-hover:decoration-[var(--text-heading)]">
              {expanded
                ? 'Show fewer details'
                : `Show ${extraPoints.length} more ${extraPoints.length === 1 ? 'detail' : 'details'}`}
            </span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={`transition-transform duration-200 ease-[var(--ease-ui)] ${
                expanded ? 'rotate-180' : ''
              }`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}

export function ContributionPhotos({
  photos,
  preload = false
}: {
  photos?: readonly ContributionPhoto[];
  preload?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const visiblePhotos = photos ? photos.slice(0, 2) : [];
  const activePhoto = activeIndex !== null ? visiblePhotos[activeIndex] ?? null : null;
  const isOpen = activePhoto !== null;

  function closeViewer() {
    const returnIndex = activeIndex;
    setActiveIndex(null);
    if (returnIndex !== null) {
      requestAnimationFrame(() => {
        triggerRefs.current[returnIndex]?.focus();
      });
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      const root = document.documentElement;
      const body = document.body;
      const scrollY = window.scrollY;
      const hasClassicScrollbar = window.innerWidth > root.clientWidth;
      const prevRootOverflow = root.style.overflow;
      const prevRootHeight = root.style.height;
      const prevBodyOverflowY = body.style.overflowY;
      const prevBodyHeight = body.style.height;

      root.dataset.scrollLock = 'true';
      root.style.overflow = 'hidden';
      root.style.height = '100%';
      body.style.height = '100%';
      body.style.overflowY = hasClassicScrollbar ? 'scroll' : 'hidden';
      body.scrollTop = scrollY;

      if (!dialog.open) dialog.showModal();

      const preventWheel = (event: WheelEvent) => {
        event.preventDefault();
      };
      const preventTouchScroll = (event: TouchEvent) => {
        if (event.touches.length <= 1) event.preventDefault();
      };
      const preventScrollKeys = (event: KeyboardEvent) => {
        if (!SCROLL_KEYS.has(event.key)) return;
        if (event.key === ' ' && event.target instanceof HTMLButtonElement) return;
        event.preventDefault();
      };

      window.addEventListener('wheel', preventWheel, { passive: false });
      window.addEventListener('touchmove', preventTouchScroll, { passive: false });
      window.addEventListener('keydown', preventScrollKeys);
      return () => {
        window.removeEventListener('wheel', preventWheel);
        window.removeEventListener('touchmove', preventTouchScroll);
        window.removeEventListener('keydown', preventScrollKeys);
        root.style.overflow = prevRootOverflow;
        root.style.height = prevRootHeight;
        body.style.overflowY = prevBodyOverflowY;
        body.style.height = prevBodyHeight;
        window.scrollTo({ top: scrollY, behavior: 'instant' });
        requestAnimationFrame(() => {
          if (!document.querySelector('dialog[open]')) {
            delete root.dataset.scrollLock;
          }
        });
      };
    }

    if (dialog.open) dialog.close();
  }, [isOpen]);

  if (visiblePhotos.length === 0) return null;

  return (
    <>
      <div className="mt-2 flex flex-wrap items-center gap-2.5 sm:mt-3.5">
        {visiblePhotos.map((photo, index) => (
          <button
            key={`${photo.src}-${index}`}
            ref={(el) => {
              triggerRefs.current[index] = el;
            }}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`Open photograph: ${photo.alt}`}
            className="group relative block aspect-[16/10] w-[calc(50%-0.3125rem)] max-w-[8.5rem] shrink-0 cursor-zoom-in overflow-hidden rounded-lg border border-[var(--line-subtle)] bg-[var(--surface-subtle)] transition-colors duration-200 hover:border-[var(--line-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-heading)] sm:w-[9.75rem] sm:max-w-none"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              preload={preload}
              sizes="(max-width: 639px) 136px, 156px"
              className="contribution-photo-img object-cover group-hover:scale-[1.03]"
            />
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        onCancel={(event) => {
          event.preventDefault();
          closeViewer();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeViewer();
        }}
        aria-label={activePhoto ? activePhoto.alt : 'Photograph preview'}
        className="contribution-lightbox m-auto max-h-[82dvh] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border-0 bg-[var(--surface-subtle)] p-0 shadow-2xl ring-2 ring-[#f6f5f2]/75 sm:max-h-[88dvh] sm:max-w-[min(90vw,56rem)] sm:rounded-2xl dark:ring-[#f0efea]/42"
      >
        {activePhoto && (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              className="block max-h-[82dvh] max-w-[calc(100vw-1.5rem)] w-auto object-contain sm:max-h-[88dvh] sm:max-w-[min(90vw,56rem)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/10"
            />

            <button
              type="button"
              onClick={closeViewer}
              aria-label="Close photograph preview"
              className="lightbox-close-btn absolute top-2.5 right-2.5 z-10 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/92 text-[#171715] shadow-[0_2px_10px_rgba(23,23,21,0.16)] ring-1 ring-[#171715]/12 backdrop-blur-md after:absolute after:-inset-1.5 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-heading)] sm:top-3 sm:right-3 sm:h-9 sm:w-9 sm:after:inset-0 dark:bg-[#1b1b19]/90 dark:text-[#f0efea] dark:shadow-[0_4px_14px_rgba(0,0,0,0.48)] dark:ring-[#f0efea]/16"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="lightbox-close-icon h-3.5 w-3.5 sm:h-4 sm:w-4"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
