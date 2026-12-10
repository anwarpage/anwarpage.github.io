'use client';

import dynamic from 'next/dynamic';
import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'anwar:desk-pet:v1';
const CHANGE_EVENT = 'anwar:desk-pet-change';
const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';

export type PetVariant = 'viewport' | 'footer';
export type PetLifecycle = 'off' | 'on' | 'leaving';

// Lazy-load the physics/canvas bundle only when the visitor opts in so default page loads stay minimal.
const LazyDeskPetCanvas = dynamic(() => import('./desk-pet-canvas'), { ssr: false });

let leavingInMemory = false;

function subscribePetLifecycle(onStoreChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      leavingInMemory = false;
      onStoreChange();
    }
  };
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener('storage', handleStorage);
  };
}

function getPetLifecycleSnapshot(): PetLifecycle {
  if (leavingInMemory) return 'leaving';
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on' ? 'on' : 'off';
  } catch {
    return 'off';
  }
}

function setPetEnabled(next: boolean) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  try {
    if (next) {
      leavingInMemory = false;
      window.localStorage.setItem(STORAGE_KEY, 'on');
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
      leavingInMemory = !prefersReduced;
    }
  } catch {
    leavingInMemory = !next && !prefersReduced;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function finishPetLeave() {
  if (!leavingInMemory) return;
  leavingInMemory = false;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function usePetLifecycle(): PetLifecycle {
  return useSyncExternalStore(subscribePetLifecycle, getPetLifecycleSnapshot, () => 'off');
}

export function useMediaQuery(query: string, serverFallback: boolean): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', onStoreChange);
      return () => mq.removeEventListener('change', onStoreChange);
    },
    [query]
  );
  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);
  return useSyncExternalStore(subscribe, getSnapshot, () => serverFallback);
}

function CatGlyph({ active }: { active: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M2.5 5.4V2.2L5.1 4.2H8.9L11.5 2.2V5.4C12.1 6.2 12.5 7.1 12.5 8.1C12.5 10.4 10.3 12 7 12C3.7 12 1.5 10.4 1.5 8.1C1.5 7.1 1.9 6.2 2.5 5.4Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
        fill={active ? 'currentColor' : 'none'}
        fillOpacity={active ? 0.16 : 0}
      />
      <circle cx="5.2" cy="7.9" r="0.8" fill="currentColor" />
      <circle cx="8.8" cy="7.9" r="0.8" fill="currentColor" />
    </svg>
  );
}

export function DeskPetToggle() {
  const lifecycle = usePetLifecycle();
  const enabled = lifecycle === 'on';

  return (
    <button
      type="button"
      data-desk-pet-ui="true"
      aria-pressed={enabled}
      aria-label={enabled ? 'Send desk cat to sleep' : 'Wake desk cat'}
      title={enabled ? 'Send desk cat to sleep' : 'Wake desk cat'}
      onClick={() => setPetEnabled(!enabled)}
      className={`tactile-btn relative inline-flex h-6 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-2.5 font-body text-[11.5px] font-medium leading-none tracking-[0.01em] transition-colors after:absolute after:-inset-x-1 after:-inset-y-2 after:content-[''] md:after:hidden ${
        enabled
          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
          : 'border-[var(--line-subtle)] bg-[var(--surface-subtle)] text-[var(--text-nav)] hover:border-[var(--line-strong)] hover:text-[var(--text-heading)]'
      }`}
    >
      <CatGlyph active={enabled} />
      <span>Pet</span>
    </button>
  );
}

// Subscribe to viewport media query only while the pet is enabled (zero idle listeners when off).
function DeskPetViewportGate({ variant, leaving }: { variant: PetVariant; leaving: boolean }) {
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY, true);
  if ((variant === 'viewport') !== isDesktop) return null;
  return <LazyDeskPetCanvas variant={variant} leaving={leaving} />;
}

export function DeskPet() {
  const lifecycle = usePetLifecycle();
  if (lifecycle === 'off') return null;
  return <DeskPetViewportGate variant="viewport" leaving={lifecycle === 'leaving'} />;
}

export function FooterDeskPet() {
  const lifecycle = usePetLifecycle();
  if (lifecycle === 'off') return null;
  return <DeskPetViewportGate variant="footer" leaving={lifecycle === 'leaving'} />;
}
