'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';

// Matches the 300ms slide below; theme flips after the slide because
// next-themes' disableTransitionOnChange pauses CSS transitions on switch.
const ANIMATION_MS = 300;

const subscribe = () => () => {};
const useMounted = () => useSyncExternalStore(subscribe, () => true, () => false);

export function ThemeSwitch() {
  const mounted = useMounted();
  const { resolvedTheme, setTheme } = useTheme();
  const [pending, setPending] = useState<boolean | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const checked = pending ?? (mounted && resolvedTheme === 'dark');

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleToggle = () => {
    const next = !checked;
    setPending(next);
    window.clearTimeout(timer.current);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = window.setTimeout(() => {
      setTheme(next ? 'dark' : 'light');
      setPending(null);
    }, reduceMotion ? 0 : ANIMATION_MS);
  };

  return (
    <div key={mounted ? 'client' : 'server'} className={mounted ? undefined : 'invisible'}>
      <div className="relative inline-grid h-7 grid-cols-[1fr_1fr] items-center text-sm font-medium">
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label="Toggle light or dark theme"
          data-state={checked ? 'checked' : 'unchecked'}
          onClick={handleToggle}
          className="peer absolute inset-0 inline-flex h-[inherit] w-auto shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-[var(--line-strong)]/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-heading)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
        >
          <span
            data-state={checked ? 'checked' : 'unchecked'}
            className="pointer-events-none z-10 block h-full w-1/2 rounded-full bg-white shadow-lg transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none data-[state=checked]:translate-x-full data-[state=unchecked]:translate-x-0"
          />
        </button>
        <span className="pointer-events-none relative ms-0.5 flex min-w-6 items-center justify-center text-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none peer-data-[state=checked]:invisible peer-data-[state=unchecked]:translate-x-full">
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
        <span className="pointer-events-none relative me-0.5 flex min-w-6 items-center justify-center text-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none peer-data-[state=checked]:-translate-x-full peer-data-[state=unchecked]:invisible">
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
      </div>
    </div>
  );
}
