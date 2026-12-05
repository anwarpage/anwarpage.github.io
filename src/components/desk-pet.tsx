'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'anwar:desk-pet:v1';
const CHANGE_EVENT = 'anwar:desk-pet-change';
const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';

// Sprite sheet: 4 columns x 5 rows, 112x96px per cell (rendered crisp at exact 2x -> 56x48px)
const SPRITE_URL = '/pet/cat-sprites.webp';
const COLS = 4;
const ROWS = 5;
const PET_WIDTH = 56;
const PET_HEIGHT = 48;
const TREAT_WIDTH = 22;
const TREAT_HEIGHT = 14;
const VIEWPORT_EDGE_MARGIN = 16;
const FOOTER_EDGE_MARGIN = 4;

// Organic locomotion physics
const WALK_MAX_SPEED = 58;
const WALK_ACCEL = 220;
const RUN_MAX_SPEED = 148;
const RUN_ACCEL = 440;
const BRAKE_DECEL = 380;
const GRAVITY = 960;
const WALK_STRIDE_PX = 9.5;
const RUN_STRIDE_PX = 18.5;

// Bottom interaction zone for gentle cursor curiosity (desktop only)
const CURSOR_ACTIVE_ZONE_PX = 175;
const CURSOR_STOP_BUFFER_PX = 40;
const CURSOR_WAKE_DIST_PX = 96;

type PetVariant = 'viewport' | 'footer';

type PetMode =
  | 'sit'
  | 'walk'
  | 'run'
  | 'stretch'
  | 'sleep'
  | 'wake'
  | 'treat-chase'
  | 'treat-eat'
  | 'cursor-chase'
  | 'petted';

interface SpriteFrame {
  row: number;
  col: number;
}

interface EmoteState {
  id: number;
  symbol: '♥' | '♪' | '!';
  kind: 'float' | 'pop';
}

interface TreatVisual {
  id: number;
  x: number;
  initialY: number;
}

// Lightweight external store shared between DeskPetToggle, DeskPet (desktop), and FooterDeskPet (mobile).
function subscribePetEnabled(onStoreChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) onStoreChange();
  };
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener('storage', handleStorage);
  };
}

function getPetEnabledSnapshot(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

function setPetEnabled(next: boolean) {
  try {
    if (next) {
      window.localStorage.setItem(STORAGE_KEY, 'on');
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors (e.g. private browsing).
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function usePetEnabled(): boolean {
  return useSyncExternalStore(subscribePetEnabled, getPetEnabledSnapshot, () => false);
}

function subscribeReducedMotion(onStoreChange: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );
}

function subscribeDesktopViewport(onStoreChange: () => void) {
  const mq = window.matchMedia(DESKTOP_MEDIA_QUERY);
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

function getDesktopViewportSnapshot(): boolean {
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
}

function useIsDesktopViewport(): boolean {
  return useSyncExternalStore(
    subscribeDesktopViewport,
    getDesktopViewportSnapshot,
    () => true
  );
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

// Crisp pixel-art fish biscuit treat matching the cat's warm 32-bit palette & dark brown outline.
function FishTreatGlyph() {
  return (
    <svg
      width={TREAT_WIDTH}
      height={TREAT_HEIGHT}
      viewBox="0 0 11 7"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="block"
    >
      <rect x="0" y="1" width="1" height="5" fill="#3a1f16" />
      <rect x="1" y="1" width="1" height="1" fill="#3a1f16" />
      <rect x="1" y="5" width="1" height="1" fill="#3a1f16" />
      <rect x="2" y="2" width="1" height="1" fill="#3a1f16" />
      <rect x="2" y="4" width="1" height="1" fill="#3a1f16" />
      <rect x="3" y="1" width="1" height="1" fill="#3a1f16" />
      <rect x="3" y="5" width="1" height="1" fill="#3a1f16" />
      <rect x="4" y="0" width="4" height="1" fill="#3a1f16" />
      <rect x="4" y="6" width="4" height="1" fill="#3a1f16" />
      <rect x="8" y="1" width="2" height="1" fill="#3a1f16" />
      <rect x="8" y="5" width="2" height="1" fill="#3a1f16" />
      <rect x="10" y="2" width="1" height="3" fill="#3a1f16" />

      <rect x="1" y="2" width="1" height="3" fill="#e58c4e" />
      <rect x="2" y="3" width="1" height="1" fill="#e58c4e" />
      <rect x="3" y="2" width="1" height="3" fill="#f3a86b" />
      <rect x="4" y="1" width="4" height="2" fill="#f9be82" />
      <rect x="4" y="3" width="4" height="2" fill="#e58c4e" />
      <rect x="4" y="5" width="4" height="1" fill="#cf7339" />
      <rect x="8" y="2" width="2" height="3" fill="#f9be82" />
      <rect x="5" y="1" width="2" height="1" fill="#fff0d8" />
      <rect x="8" y="2" width="1" height="1" fill="#3a1f16" />
    </svg>
  );
}

// Proper compact pill button matching the site's rounded-full button family (CopyEmailButton).
// Uses an invisible vertical hit-area buffer on mobile so touch tapping stays effortless.
export function DeskPetToggle() {
  const enabled = usePetEnabled();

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

function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function clampBound(x: number, itemWidth: number, stageWidth: number, margin: number): number {
  const maxX = Math.max(margin, stageWidth - itemWidth - margin);
  return Math.min(Math.max(x, margin), maxX);
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'a, button, input, textarea, select, label, summary, [role="button"], [contenteditable="true"], [data-desk-pet-ui="true"], pre, code'
    )
  );
}

function DeskPetCanvas({ variant }: { variant: PetVariant }) {
  const reducedMotion = usePrefersReducedMotion();
  const isFooter = variant === 'footer';
  const margin = isFooter ? FOOTER_EDGE_MARGIN : VIEWPORT_EDGE_MARGIN;

  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [modeLabel, setModeLabel] = useState<PetMode>('sit');
  const [frame, setFrame] = useState<SpriteFrame>({ row: 0, col: 0 });
  const [showSleepingZ, setShowSleepingZ] = useState(false);
  const [emote, setEmote] = useState<EmoteState | null>(null);
  const [treat, setTreat] = useState<TreatVisual | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const catNodeRef = useRef<HTMLDivElement | null>(null);
  const treatNodeRef = useRef<HTMLDivElement | null>(null);

  // Mutable physics & AI state (updated at 60/120fps with zero React re-renders during motion)
  const physRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    scaleX: 1,
    scaleY: 1,
    facing: 'right' as 'left' | 'right',
    mode: 'sit' as PetMode,
    lastMode: 'sit' as PetMode,
    targetX: 0,
    modeStartedAt: 0,
    modeEndsAt: 0,
    strideAccum: 0,
    moveCol: 0,
    nextBlinkAt: 0,
    blinkStage: 0,
    blinkStepAt: 0,
    nextTailAt: 0,
    tailAlt: false,
    hovered: false,
    pointerX: -1,
    pointerY: -1,
    pointerMovedAt: 0,
    cursorCooldownUntil: 0,
    petStreak: 0,
    lastPetAt: 0,
    treatActive: false,
    treatX: 0,
    treatY: 0,
    treatVy: 0,
    treatLanded: false,
    emoteSeq: 0,
    treatSeq: 0
  });

  const emoteTimerRef = useRef<number | undefined>(undefined);

  const getStageWidth = () => {
    if (isFooter) {
      return stageRef.current?.clientWidth || Math.max(240, window.innerWidth - 48);
    }
    return window.innerWidth;
  };

  const triggerEmote = (symbol: EmoteState['symbol'], kind: EmoteState['kind'], durationMs = 950) => {
    const id = ++physRef.current.emoteSeq;
    setEmote({ id, symbol, kind });
    if (emoteTimerRef.current) window.clearTimeout(emoteTimerRef.current);
    emoteTimerRef.current = window.setTimeout(() => {
      setEmote((curr) => (curr?.id === id ? null : curr));
    }, durationMs);
  };

  const dropTreatAt = (localX: number, initialDropHeight: number) => {
    const p = physRef.current;
    const now = performance.now();
    const stageW = getStageWidth();
    const tx = clampBound(localX - TREAT_WIDTH / 2, TREAT_WIDTH, stageW, margin);
    const initialY = -Math.min(72, Math.max(24, initialDropHeight));

    p.treatActive = true;
    p.treatX = tx;
    p.treatY = initialY;
    p.treatVy = -65;
    p.treatLanded = false;

    const treatId = ++p.treatSeq;
    setTreat({ id: treatId, x: tx, initialY });

    const catCenter = p.x + PET_WIDTH / 2;
    const treatCenter = tx + TREAT_WIDTH / 2;
    const nextFacing: 'left' | 'right' = treatCenter >= catCenter ? 'right' : 'left';
    p.facing = nextFacing;
    setFacing(nextFacing);

    const mouthOffset = nextFacing === 'right' ? PET_WIDTH - 14 : 14;
    p.targetX = clampBound(treatCenter - mouthOffset, PET_WIDTH, stageW, margin);
    p.lastMode = p.mode;
    p.mode = 'treat-chase';
    p.modeStartedAt = now;
    p.modeEndsAt = now + 9000;
    setModeLabel('treat-chase');
    setShowSleepingZ(false);

    if (p.y === 0) {
      p.vy = -155;
      p.scaleX = 0.92;
      p.scaleY = 1.1;
    }
    triggerEmote('!', 'pop', 500);
  };

  useEffect(() => {
    return () => {
      if (emoteTimerRef.current) window.clearTimeout(emoteTimerRef.current);
    };
  }, []);

  // Initialize starting position & keep clamped on resize.
  useEffect(() => {
    const p = physRef.current;
    const stageW = isFooter
      ? stageRef.current?.clientWidth || Math.max(240, window.innerWidth - 48)
      : window.innerWidth;

    p.x = isFooter
      ? clampBound((stageW - PET_WIDTH) / 2, PET_WIDTH, stageW, margin)
      : clampBound(stageW - PET_WIDTH - 42, PET_WIDTH, stageW, margin);
    p.targetX = p.x;

    if (catNodeRef.current) {
      catNodeRef.current.style.transform = `translate3d(${p.x.toFixed(2)}px, 0px, 0)`;
    }

    const handleResize = () => {
      const nextW = isFooter
        ? stageRef.current?.clientWidth || Math.max(240, window.innerWidth - 48)
        : window.innerWidth;
      p.x = clampBound(p.x, PET_WIDTH, nextW, margin);
      p.targetX = clampBound(p.targetX, PET_WIDTH, nextW, margin);
      if (p.treatActive) {
        p.treatX = clampBound(p.treatX, TREAT_WIDTH, nextW, margin);
      }
      if (catNodeRef.current) {
        catNodeRef.current.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) scale(${p.scaleX.toFixed(3)}, ${p.scaleY.toFixed(3)})`;
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isFooter, margin]);

  // Desktop viewport only: mouse curiosity + clicking empty page space drops a fish treat.
  useEffect(() => {
    if (reducedMotion || isFooter) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const p = physRef.current;
      p.pointerX = e.clientX;
      p.pointerY = e.clientY;
      p.pointerMovedAt = performance.now();
    };

    const handleDocumentClick = (e: MouseEvent) => {
      if (e.button !== 0) return;
      if (isInteractiveTarget(e.target)) return;
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed) return;

      dropTreatAt(e.clientX, window.innerHeight - e.clientY);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('click', handleDocumentClick);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('click', handleDocumentClick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, isFooter]);

  // Main 60/120fps physics + organic state machine loop
  useEffect(() => {
    if (reducedMotion) return;

    const p = physRef.current;
    const now0 = performance.now();
    p.mode = 'sit';
    p.modeStartedAt = now0;
    p.modeEndsAt = now0 + randomRange(2400, 4200);
    p.nextBlinkAt = now0 + randomRange(1600, 3400);
    p.nextTailAt = now0 + randomRange(1500, 3000);

    let rafId = 0;
    let lastTs = now0;
    let lastRow = 0;
    let lastCol = 0;
    let lastSleepingZ = false;

    const getWidth = () =>
      isFooter
        ? stageRef.current?.clientWidth || Math.max(240, window.innerWidth - 48)
        : window.innerWidth;

    const setFrameFast = (row: number, col: number) => {
      if (row !== lastRow || col !== lastCol) {
        lastRow = row;
        lastCol = col;
        setFrame({ row, col });
      }
    };

    const setFacingFast = (dir: 'left' | 'right') => {
      if (p.facing !== dir) {
        p.facing = dir;
        setFacing(dir);
      }
    };

    const setSleepZFast = (val: boolean) => {
      if (val !== lastSleepingZ) {
        lastSleepingZ = val;
        setShowSleepingZ(val);
      }
    };

    const enterMode = (next: PetMode, now: number, durationMs: number) => {
      p.lastMode = p.mode;
      p.mode = next;
      p.modeStartedAt = now;
      p.modeEndsAt = now + durationMs;
      setModeLabel(next);
      if (next !== 'sleep') setSleepZFast(false);
    };

    const chooseNextAutonomousMode = (now: number) => {
      const stageW = getWidth();
      const roll = Math.random();

      if (p.mode === 'sleep') {
        enterMode('wake', now, 950);
        return;
      }
      if (p.mode === 'wake') {
        if (roll < 0.72) {
          enterMode('stretch', now, 2150);
          return;
        }
        enterMode('sit', now, randomRange(3200, 5600));
        return;
      }

      if (roll < 0.28) {
        enterMode('sleep', now, randomRange(8000, 14000));
      } else if (roll < 0.5) {
        enterMode('sit', now, randomRange(3800, 6800));
        p.blinkStage = 0;
        p.nextBlinkAt = now + randomRange(1500, 3200);
      } else if (roll < 0.62) {
        enterMode('stretch', now, 2150);
      } else {
        const isRun = !isFooter && roll > 0.86;
        const minSpan = Math.min(isRun ? 200 : 72, stageW * 0.24);
        const maxSpan = Math.min(isRun ? 460 : 280, stageW * 0.62);
        const dir = Math.random() < 0.5 ? -1 : 1;
        let candidate = clampBound(p.x + randomRange(minSpan, maxSpan) * dir, PET_WIDTH, stageW, margin);
        if (Math.abs(candidate - p.x) < 36) {
          candidate = clampBound(p.x - randomRange(minSpan, maxSpan) * dir, PET_WIDTH, stageW, margin);
        }
        p.targetX = candidate;
        setFacingFast(candidate >= p.x ? 'right' : 'left');
        p.strideAccum = 0;
        p.moveCol = 0;
        enterMode(isRun ? 'run' : 'walk', now, 9000);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      const stageW = getWidth();

      // 1. Update dropped fish treat gravity & bouncy settle
      if (p.treatActive && treatNodeRef.current) {
        if (!p.treatLanded) {
          p.treatVy += GRAVITY * 0.9 * dt;
          p.treatY += p.treatVy * dt;
          if (p.treatY >= 0) {
            p.treatY = 0;
            if (Math.abs(p.treatVy) > 75) {
              p.treatVy = -p.treatVy * 0.36;
            } else {
              p.treatVy = 0;
              p.treatLanded = true;
            }
          }
        }
        treatNodeRef.current.style.transform = `translate3d(${p.treatX.toFixed(1)}px, ${p.treatY.toFixed(1)}px, 0)`;
      }

      // 2. Smooth vertical hop gravity & squash-and-stretch spring back to (1, 1)
      if (p.y < 0 || p.vy !== 0) {
        p.vy += GRAVITY * dt;
        p.y += p.vy * dt;
        if (p.y >= 0) {
          p.y = 0;
          if (p.vy > 110) {
            p.scaleX = 1.1;
            p.scaleY = 0.9;
          }
          p.vy = 0;
        }
      }
      const springRate = Math.min(1, dt * 13);
      p.scaleX += (1 - p.scaleX) * springRate;
      p.scaleY += (1 - p.scaleY) * springRate;

      // 3. Gentle cursor curiosity near the bottom edge (desktop viewport mode only)
      if (!isFooter) {
        const cursorFresh = now - p.pointerMovedAt < 750;
        const inBottomZone =
          p.pointerY >= 0 && window.innerHeight - p.pointerY <= CURSOR_ACTIVE_ZONE_PX;

        if (
          cursorFresh &&
          inBottomZone &&
          !p.treatActive &&
          !p.hovered &&
          p.mode !== 'petted' &&
          p.mode !== 'treat-eat' &&
          p.mode !== 'stretch'
        ) {
          const catCenter = p.x + PET_WIDTH / 2;
          const dxToCursor = p.pointerX - catCenter;
          const absDist = Math.abs(dxToCursor);

          if (p.mode === 'sit') {
            if (absDist > 24) {
              setFacingFast(dxToCursor >= 0 ? 'right' : 'left');
            }
            if (absDist > CURSOR_WAKE_DIST_PX && now >= p.cursorCooldownUntil) {
              const stopX = clampBound(
                p.pointerX - PET_WIDTH / 2 - Math.sign(dxToCursor) * CURSOR_STOP_BUFFER_PX,
                PET_WIDTH,
                stageW,
                margin
              );
              p.targetX = stopX;
              setFacingFast(stopX >= p.x ? 'right' : 'left');
              enterMode('cursor-chase', now, 4200);
            }
          } else if (p.mode === 'cursor-chase') {
            const stopX = clampBound(
              p.pointerX - PET_WIDTH / 2 - Math.sign(dxToCursor || 1) * CURSOR_STOP_BUFFER_PX,
              PET_WIDTH,
              stageW,
              margin
            );
            if (Math.abs(stopX - p.x) > 18) {
              p.targetX = stopX;
            }
          }
        }
      }

      // 4. Mode behavior & organic velocity steering
      const isLocomoting =
        p.mode === 'walk' ||
        p.mode === 'run' ||
        p.mode === 'treat-chase' ||
        p.mode === 'cursor-chase';

      if (p.hovered && (p.mode === 'walk' || p.mode === 'run' || p.mode === 'cursor-chase')) {
        enterMode('sit', now, 2600);
      }

      if (isLocomoting) {
        const dist = p.targetX - p.x;
        const absDist = Math.abs(dist);
        const dir = dist >= 0 ? 1 : -1;

        const isFastMode =
          p.mode === 'run' ||
          p.mode === 'treat-chase' ||
          (p.mode === 'cursor-chase' && absDist > 155);

        const maxSpeed = isFastMode ? RUN_MAX_SPEED : WALK_MAX_SPEED;
        const accel = isFastMode ? RUN_ACCEL : WALK_ACCEL;

        const arrivalSpeed = Math.sqrt(2 * BRAKE_DECEL * absDist);
        const desiredVx = dir * Math.min(maxSpeed, arrivalSpeed);

        const dv = desiredVx - p.vx;
        const maxDeltaV = (Math.abs(desiredVx) > Math.abs(p.vx) ? accel : BRAKE_DECEL) * dt;
        if (Math.abs(dv) <= maxDeltaV) {
          p.vx = desiredVx;
        } else {
          p.vx += Math.sign(dv) * maxDeltaV;
        }

        const prevX = p.x;
        p.x = clampBound(p.x + p.vx * dt, PET_WIDTH, stageW, margin);
        const moved = Math.abs(p.x - prevX);

        if (Math.abs(p.vx) > 6) {
          setFacingFast(p.vx >= 0 ? 'right' : 'left');
        }

        const speedAbs = Math.abs(p.vx);
        // Lock cleanly to run row during fast dashes instead of flickering back to walk mid-brake
        const useRunRow =
          p.mode === 'run' ||
          p.mode === 'treat-chase' ||
          (p.mode === 'cursor-chase' && speedAbs > WALK_MAX_SPEED * 1.15);
        const stridePx = useRunRow ? RUN_STRIDE_PX : WALK_STRIDE_PX;
        p.strideAccum += moved;
        if (p.strideAccum >= stridePx) {
          p.strideAccum %= stridePx;
          p.moveCol = (p.moveCol + 1) % COLS;
        }
        setFrameFast(useRunRow ? 2 : 1, p.moveCol);

        if (absDist < 4 && speedAbs < 16) {
          p.x = clampBound(p.targetX, PET_WIDTH, stageW, margin);
          p.vx = 0;

          if (p.mode === 'treat-chase') {
            enterMode('treat-eat', now, 1150);
            p.scaleX = 1.09;
            p.scaleY = 0.91;
          } else if (p.mode === 'cursor-chase') {
            p.cursorCooldownUntil = now + 2600;
            enterMode('sit', now, randomRange(3200, 5600));
            p.blinkStage = 0;
            p.nextBlinkAt = now + randomRange(1000, 2400);
            setFrameFast(0, 0);
          } else {
            enterMode('sit', now, randomRange(3600, 6400));
            p.blinkStage = 0;
            p.nextBlinkAt = now + randomRange(1400, 3200);
            setFrameFast(0, 0);
          }
        } else if (now >= p.modeEndsAt && p.mode !== 'treat-chase') {
          enterMode('sit', now, randomRange(3200, 5400));
        }
      } else {
        if (Math.abs(p.vx) > 0.5) {
          const decel = BRAKE_DECEL * dt;
          p.vx = Math.abs(p.vx) <= decel ? 0 : p.vx - Math.sign(p.vx) * decel;
          p.x = clampBound(p.x + p.vx * dt, PET_WIDTH, stageW, margin);
        } else {
          p.vx = 0;
        }

        if (p.mode === 'treat-eat') {
          const elapsed = now - p.modeStartedAt;
          if (elapsed < 380) {
            setFrameFast(3, 1);
            if (Math.floor(elapsed / 120) % 2 === 0) {
              p.scaleX = 1.05;
              p.scaleY = 0.95;
            }
          } else {
            if (p.treatActive) {
              p.treatActive = false;
              setTreat(null);
              p.vy = -135;
              p.scaleX = 0.94;
              p.scaleY = 1.08;
              triggerEmote('♥', 'float', 950);
            }
            setFrameFast(3, 3);
            if (now >= p.modeEndsAt) {
              enterMode('sit', now, randomRange(3800, 6400));
              setFrameFast(0, 0);
            }
          }
        } else if (p.mode === 'petted') {
          setFrameFast(3, 3);
          if (now >= p.modeEndsAt) {
            if (p.treatActive) {
              enterMode('treat-chase', now, 9000);
            } else if (p.petStreak >= 3) {
              p.petStreak = 0;
              enterMode('stretch', now, 2150);
            } else {
              enterMode('sit', now, randomRange(3400, 5800));
              setFrameFast(0, 0);
            }
          }
        } else if (p.mode === 'sit') {
          if (now >= p.modeEndsAt && !p.hovered) {
            chooseNextAutonomousMode(now);
          } else if (p.blinkStage === 0 && now >= p.nextBlinkAt) {
            p.blinkStage = 1;
            p.blinkStepAt = now + 70;
            setFrameFast(0, 2);
          } else if (p.blinkStage === 1 && now >= p.blinkStepAt) {
            p.blinkStage = 2;
            p.blinkStepAt = now + 125;
            setFrameFast(0, 3);
          } else if (p.blinkStage === 2 && now >= p.blinkStepAt) {
            p.blinkStage = 3;
            p.blinkStepAt = now + 70;
            setFrameFast(0, 2);
          } else if (p.blinkStage === 3 && now >= p.blinkStepAt) {
            p.blinkStage = 0;
            p.nextBlinkAt = now + randomRange(2400, 5200);
            setFrameFast(0, p.tailAlt ? 1 : 0);
          } else if (p.blinkStage === 0 && now >= p.nextTailAt) {
            p.tailAlt = !p.tailAlt;
            p.nextTailAt = now + randomRange(1700, 3400);
            setFrameFast(0, p.tailAlt ? 1 : 0);
          }
        } else if (p.mode === 'stretch') {
          const elapsed = now - p.modeStartedAt;
          if (now >= p.modeEndsAt) {
            enterMode('sit', now, randomRange(3400, 5800));
            setFrameFast(0, 0);
          } else if (elapsed < 280) {
            setFrameFast(3, 0);
          } else if (elapsed < 760) {
            setFrameFast(3, 1);
          } else if (elapsed < 1620) {
            setFrameFast(3, 2);
          } else {
            setFrameFast(3, 1);
          }
        } else if (p.mode === 'sleep') {
          const elapsed = now - p.modeStartedAt;
          if (now >= p.modeEndsAt) {
            chooseNextAutonomousMode(now);
          } else if (elapsed < 650) {
            setFrameFast(4, 0);
            setSleepZFast(false);
          } else if (elapsed < 1500) {
            setFrameFast(4, 1);
            setSleepZFast(false);
          } else {
            const breathCol = Math.floor((elapsed - 1500) / 1850) % 2 === 0 ? 2 : 3;
            setFrameFast(4, breathCol);
            setSleepZFast(true);
          }
        } else if (p.mode === 'wake') {
          const elapsed = now - p.modeStartedAt;
          setSleepZFast(false);
          if (now >= p.modeEndsAt) {
            chooseNextAutonomousMode(now);
          } else if (elapsed < 450) {
            setFrameFast(4, 1);
          } else {
            setFrameFast(4, 0);
          }
        }
      }

      // 5. Commit buttery-smooth GPU transform directly to DOM (0 React renders)
      if (catNodeRef.current) {
        // Walk frames already bake natural +3px passing-step bob into the sprite;
        // only add a subtle 2px airborne lift on the two mid-air bounding frames of Row 2 (run).
        const runAirborneLift =
          isLocomoting && p.y === 0 && lastRow === 2 && (lastCol === 1 || lastCol === 2)
            ? -2
            : 0;
        const renderY = p.y + runAirborneLift;
        catNodeRef.current.style.transform = `translate3d(${p.x.toFixed(2)}px, ${renderY.toFixed(2)}px, 0) scale(${p.scaleX.toFixed(3)}, ${p.scaleY.toFixed(3)})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion, isFooter, margin]);

  const handlePet = () => {
    const p = physRef.current;
    const now = performance.now();

    if (reducedMotion) {
      setFrame({ row: 3, col: 3 });
      triggerEmote('♥', 'float', 950);
      return;
    }

    p.petStreak = now - p.lastPetAt < 2600 ? p.petStreak + 1 : 1;
    p.lastPetAt = now;

    p.vx = 0;
    if (p.y === 0) {
      p.vy = p.petStreak >= 3 ? -235 : -175;
      p.scaleX = 0.9;
      p.scaleY = 1.12;
    }

    p.lastMode = p.mode;
    p.mode = 'petted';
    p.modeStartedAt = now;
    p.modeEndsAt = now + 980;
    setModeLabel('petted');
    setShowSleepingZ(false);
    setFrame({ row: 3, col: 3 });

    triggerEmote(p.petStreak >= 3 ? '♪' : '♥', 'float', 950);
  };

  // On mobile footer stage, tapping empty space inside the footer strip drops a fish treat there.
  const handleFooterStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFooter || reducedMotion) return;
    if (isInteractiveTarget(e.target)) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    dropTreatAt(e.clientX - rect.left, Math.max(24, rect.bottom - e.clientY));
  };

  const activeFrame: SpriteFrame = reducedMotion
    ? emote?.symbol === '♥'
      ? { row: 3, col: 3 }
      : { row: 4, col: 2 }
    : frame;

  const flipHorizontal = facing === 'left';

  return (
    <div
      ref={stageRef}
      role="region"
      aria-label="Desk cat companion"
      onClick={isFooter ? handleFooterStageClick : undefined}
      className={
        isFooter
          ? 'relative mt-3 flex h-[54px] w-full items-end overflow-x-clip overflow-y-visible leading-none md:hidden'
          : 'pointer-events-none fixed inset-x-0 bottom-0 z-40 hidden items-end overflow-x-clip leading-none md:flex'
      }
      style={isFooter ? undefined : { paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {/* Dropped pixel fish treat resting on the stage floor */}
      {treat && (
        <div
          key={treat.id}
          ref={treatNodeRef}
          aria-hidden="true"
          className={`pointer-events-none left-0 will-change-transform ${
            isFooter ? 'absolute bottom-0' : 'fixed'
          }`}
          style={{
            ...(isFooter ? {} : { bottom: 'env(safe-area-inset-bottom, 0px)' }),
            width: TREAT_WIDTH,
            height: TREAT_HEIGHT,
            transform: `translate3d(${treat.x.toFixed(1)}px, ${treat.initialY.toFixed(1)}px, 0)`
          }}
        >
          <FishTreatGlyph />
        </div>
      )}

      {/* Animated cat sitting flush on the bottom edge of the viewport (desktop) or footer (mobile) */}
      <div
        ref={catNodeRef}
        className="pointer-events-auto relative block shrink-0 will-change-transform"
        style={{
          width: PET_WIDTH,
          height: PET_HEIGHT,
          transformOrigin: 'center bottom'
        }}
        onMouseEnter={() => {
          physRef.current.hovered = true;
        }}
        onMouseLeave={() => {
          physRef.current.hovered = false;
        }}
      >
        {emote && (
          <span
            key={emote.id}
            aria-hidden="true"
            className={`${
              emote.kind === 'pop' ? 'desk-pet-pop' : 'desk-pet-float'
            } pointer-events-none absolute -top-2.5 right-2 font-mono text-[12px] font-semibold leading-none text-[var(--text-heading)]`}
          >
            {emote.symbol}
          </span>
        )}

        {showSleepingZ && !emote && !reducedMotion && (
          <span
            aria-hidden="true"
            className="desk-pet-zzz pointer-events-none absolute top-2 right-1 font-mono text-[10px] leading-none text-[var(--text-nav)]"
          >
            z
          </span>
        )}

        <button
          type="button"
          data-desk-pet-ui="true"
          onClick={handlePet}
          aria-label={`Pet the desk cat (currently ${reducedMotion ? 'napping' : modeLabel})`}
          className="block cursor-pointer border-0 bg-transparent p-0 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-heading)]"
          style={{ width: PET_WIDTH, height: PET_HEIGHT }}
        >
          <span
            aria-hidden="true"
            className="block h-full w-full bg-no-repeat"
            style={{
              backgroundImage: `url(${SPRITE_URL})`,
              backgroundSize: `${COLS * PET_WIDTH}px ${ROWS * PET_HEIGHT}px`,
              backgroundPosition: `-${activeFrame.col * PET_WIDTH}px -${activeFrame.row * PET_HEIGHT}px`,
              imageRendering: 'pixelated',
              transform: flipHorizontal ? 'scaleX(-1)' : undefined
            }}
          />
        </button>
      </div>
    </div>
  );
}

// Desktop (>= 768px): full bottom-edge roaming companion mounted in RootLayout.
export function DeskPet() {
  const enabled = usePetEnabled();
  const isDesktop = useIsDesktopViewport();
  if (!enabled || !isDesktop) return null;
  return <DeskPetCanvas variant="viewport" />;
}

// Mobile (< 768px): in-flow companion tucked inside SiteFooter so it never covers page content.
export function FooterDeskPet() {
  const enabled = usePetEnabled();
  const isDesktop = useIsDesktopViewport();
  if (!enabled || isDesktop) return null;
  return <DeskPetCanvas variant="footer" />;
}
