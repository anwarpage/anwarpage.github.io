'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';

const subscribe = () => () => {};
const useMounted = () => useSyncExternalStore(subscribe, () => true, () => false);

export function ThemeSwitch() {
  const mounted = useMounted();
  const { resolvedTheme, setTheme } = useTheme();
  const rafOuter = useRef<number | undefined>(undefined);
  const rafInner = useRef<number | undefined>(undefined);
  const checked = mounted && resolvedTheme === 'dark';

  useEffect(() => {
    return () => {
      if (rafOuter.current) window.cancelAnimationFrame(rafOuter.current);
      if (rafInner.current) window.cancelAnimationFrame(rafInner.current);
      document.documentElement.classList.remove('theme-switching');
    };
  }, []);

  const handleToggle = () => {
    if (!mounted) return;
    const next = checked ? 'light' : 'dark';
    const root = document.documentElement;

    if (rafOuter.current) window.cancelAnimationFrame(rafOuter.current);
    if (rafInner.current) window.cancelAnimationFrame(rafInner.current);

    // Freeze all page transitions synchronously before swapping theme classes
    // so every element updates atomically on the exact same paint frame (0ms delay).
    root.classList.add('theme-switching');
    root.classList.toggle('dark', next === 'dark');
    root.classList.toggle('light', next === 'light');
    root.style.colorScheme = next;

    const themeColor = next === 'dark' ? '#121211' : '#ffffff';
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute('content', themeColor));

    // Flush computed styles while transition: none is active.
    void root.offsetHeight;

    setTheme(next);

    // Release the freeze after two frames so the repaint is guaranteed finished.
    rafOuter.current = window.requestAnimationFrame(() => {
      rafInner.current = window.requestAnimationFrame(() => {
        root.classList.remove('theme-switching');
        rafOuter.current = undefined;
        rafInner.current = undefined;
      });
    });
  };

  return (
    <div className="relative inline-grid h-7 grid-cols-[1fr_1fr] items-center text-sm font-medium">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label="Toggle light or dark theme"
        onClick={handleToggle}
        className="absolute inset-0 inline-flex h-[inherit] w-auto shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-[var(--line-strong)]/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-heading)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
      >
        <span className="theme-switch-knob pointer-events-none z-10 block h-full w-1/2 translate-x-0 rounded-full bg-white shadow-sm dark:translate-x-full dark:bg-[var(--text-heading)]" />
      </button>
      <span className="pointer-events-none relative ms-0.5 flex min-w-6 items-center justify-center text-center invisible dark:visible">
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" />
          <path d="m19.07 4.93-1.41 1.41" />
        </svg>
      </span>
      <span className="pointer-events-none relative me-0.5 flex min-w-6 items-center justify-center text-center visible dark:invisible">
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      </span>
    </div>
  );
}
