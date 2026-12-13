'use client';

import { useEffect, useRef, useState } from 'react';
import { finishPetLeave, type PetVariant, useMediaQuery } from '@/components/desk-pet';
import {
  CARRIED_HEIGHT,
  clamp,
  clampBound,
  computeSafeRestZones,
  FOOTER_EDGE_MARGIN,
  getNearestSafeRestX,
  isInZones,
  PET_HEIGHT,
  PET_WIDTH,
  pickRandomSafeRestX,
  randomRange,
  type Range,
  VIEWPORT_EDGE_MARGIN
} from '@/lib/desk-pet-zones';

const HINT_SEEN_KEY = 'anwar:desk-pet:hint:v1';

// Ground sheet: 4x5 (112x96px -> 56x48px). Carried sheet: 4x1 (112x128px -> 56x64px, matching head 1:1).
const SPRITE_URL = '/pet/cat-sprites.webp';
const CARRIED_SPRITE_URL = '/pet/cat-carried.webp';
const COLS = 4;
const ROWS = 5;
const TREAT_WIDTH = 22;
const TREAT_HEIGHT = 14;
const CHUTE_WIDTH = 56;
const CHUTE_HEIGHT = 44;

const WALK_MAX_SPEED = 60;
const WALK_ACCEL = 230;
const RUN_MAX_SPEED = 152;
const RUN_ACCEL = 450;
const BRAKE_DECEL = 390;
const GRAVITY = 960;
const WALK_STRIDE_PX = 9.5;
const RUN_STRIDE_PX = 18.5;

const LONG_PRESS_MS = 230;
const DRAG_THRESHOLD_PX = 6;
const TOUCH_SCROLL_CANCEL_PX = 10;
const PARACHUTE_MIN_HEIGHT_DESKTOP = 84;
const PARACHUTE_MIN_HEIGHT_MOBILE = 58;
const PARACHUTE_OPEN_DELAY_MS = 210;
const PARACHUTE_DESCENT_SPEED = 62;
const SHAKE_SPEED_THRESHOLD = 460;

const CURSOR_ACTIVE_ZONE_PX = 175;
const CURSOR_STOP_BUFFER_PX = 40;
const CURSOR_WAKE_DIST_PX = 96;

const IDLE_NAP_MS = 45_000;
const FAST_SCROLL_PX_PER_SEC = 1100;
const SCROLL_REACT_COOLDOWN_MS = 12_000;

type PetMode =
  | 'entering'
  | 'sit'
  | 'loaf'
  | 'alert'
  | 'walk'
  | 'run'
  | 'stretch'
  | 'sleep'
  | 'wake'
  | 'treat-chase'
  | 'treat-eat'
  | 'cursor-chase'
  | 'petted'
  | 'carried'
  | 'falling'
  | 'parachute'
  | 'leaving';

interface SpriteFrame {
  row: number;
  col: number;
}

interface EmoteState {
  id: number;
  symbol: '♥' | '♪' | '!' | '?' | '✦';
  kind: 'float' | 'pop';
}

interface TreatVisual {
  id: number;
  x: number;
  initialY: number;
}

const MODE_LABELS: Record<PetMode, string> = {
  entering: 'wandering in',
  sit: 'sitting',
  loaf: 'loafing comfortably',
  alert: 'perked up curiously',
  walk: 'walking',
  run: 'trotting quickly',
  stretch: 'stretching',
  sleep: 'napping',
  wake: 'waking up',
  'treat-chase': 'chasing a fish treat',
  'treat-eat': 'eating a fish treat',
  'cursor-chase': 'following your cursor',
  petted: 'enjoying pets',
  carried: 'being held up',
  falling: 'dropping down',
  parachute: 'parachuting gently down',
  leaving: 'heading off to rest'
};

function isLocomotingMode(mode: PetMode): boolean {
  return (
    mode === 'entering' ||
    mode === 'leaving' ||
    mode === 'walk' ||
    mode === 'run' ||
    mode === 'treat-chase' ||
    mode === 'cursor-chase'
  );
}

function isRestingMode(mode: PetMode): boolean {
  return mode === 'sit' || mode === 'loaf' || mode === 'sleep' || mode === 'stretch';
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'a, button, input, textarea, select, label, summary, details, img, video, iframe, [role="button"], [role="tab"], [role="link"], [role="switch"], [contenteditable="true"], [data-desk-pet-ui="true"], pre, code'
    )
  );
}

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
      <path fill="#e27a38" d="M1 2h1v3h-1zM2 3h1v1h-1zM4 3h4v2h-4z" />
      <path fill="#f4a049" d="M3 2h1v3h-1z" />
      <path fill="#f9be82" d="M4 1h4v2h-4zM8 2h2v3h-2z" />
      <path fill="#ce5b17" d="M4 5h4v1h-4z" />
      <path fill="#fdf3e2" d="M5 1h2v1h-2z" />
      <path
        fill="#3e0408"
        d="M0 1h1v5h-1zM1 1h1v1h-1zM1 5h1v1h-1zM2 2h1v1h-1zM2 4h1v1h-1zM3 1h1v1h-1zM3 5h1v1h-1zM4 0h4v1h-4zM4 6h4v1h-4zM8 1h2v1h-2zM8 5h2v1h-2zM10 2h1v3h-1zM8 2h1v1h-1z"
      />
    </svg>
  );
}

function ParachuteGlyph() {
  return (
    <svg
      width={CHUTE_WIDTH}
      height={CHUTE_HEIGHT}
      viewBox="0 0 28 22"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="block"
    >
      <path fill="#fdf3e2" d="M9 1h10v1h-10zM6 2h16v1h-16zM4 3h20v2h-20zM3 5h22v5h-22z" />
      <path
        fill="#f4a049"
        d="M3 5h4v5h-4zM4 3h4v2h-4zM6 2h3v1h-3zM12 1h4v9h-4zM21 5h4v5h-4zM20 3h4v2h-4zM19 2h3v1h-3z"
      />
      <path fill="#e27a38" d="M3 8h4v2h-4zM12 8h4v2h-4zM21 8h4v2h-4z" />
      <path fill="#fbe7ce" d="M7 8h5v2h-5zM16 8h5v2h-5z" />
      <path fill="#ffffff" d="M10 2h2v2h-2z" />
      <path fill="#f9be82" d="M13 2h2v1h-2z" />
      <path fill="#d66420" d="M7 4h1v6h-1zM11 2h1v8h-1zM16 2h1v8h-1zM20 4h1v6h-1z" />
      <path
        fill="#3e0408"
        d="M9 0h10v1h-10zM6 1h3v1h-3zM19 1h3v1h-3zM4 2h2v1h-2zM22 2h2v1h-2zM3 3h1v2h-1zM24 3h1v2h-1zM2 5h1v5h-1zM25 5h1v5h-1zM3 10h4v1h-4zM7 9h1v1h-1zM8 10h3v1h-3zM11 9h1v1h-1zM12 10h4v1h-4zM16 9h1v1h-1zM17 10h3v1h-3zM20 9h1v1h-1zM21 10h4v1h-4zM4 11h1v2h-1zM5 13h1v2h-1zM6 15h1v2h-1zM7 17h1v2h-1zM8 19h1v3h-1zM10 11h1v3h-1zM11 14h1v4h-1zM12 18h1v4h-1zM17 11h1v3h-1zM16 14h1v4h-1zM15 18h1v4h-1zM23 11h1v2h-1zM22 13h1v2h-1zM21 15h1v2h-1zM20 17h1v2h-1zM19 19h1v3h-1z"
      />
    </svg>
  );
}

export default function DeskPetCanvas({
  variant,
  leaving
}: {
  variant: PetVariant;
  leaving: boolean;
}) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)', false);
  const isFooter = variant === 'footer';
  const margin = isFooter ? FOOTER_EDGE_MARGIN : VIEWPORT_EDGE_MARGIN;

  const [facing, setFacing] = useState<'left' | 'right'>('left');
  const [modeLabel, setModeLabel] = useState<PetMode>(reducedMotion ? 'sit' : 'entering');
  const [frame, setFrame] = useState<SpriteFrame>({ row: 0, col: 0 });
  const [showSleepingZ, setShowSleepingZ] = useState(false);
  const [showParachute, setShowParachute] = useState(false);
  const [isCarriedUI, setIsCarriedUI] = useState(false);
  const [emote, setEmote] = useState<EmoteState | null>(null);
  const [treat, setTreat] = useState<TreatVisual | null>(null);
  const [showHint, setShowHint] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const catNodeRef = useRef<HTMLDivElement | null>(null);
  const shadowNodeRef = useRef<HTMLDivElement | null>(null);
  const treatNodeRef = useRef<HTMLDivElement | null>(null);

  const physRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    scaleX: 1,
    scaleY: 1,
    tilt: 0,
    facing: 'left' as 'left' | 'right',
    mode: 'sit' as PetMode,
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
    loafDrowsy: false,
    nextLoafBlinkAt: 0,
    hovered: false,
    pointerX: -1,
    pointerY: -1,
    pointerMovedAt: 0,
    cursorCooldownUntil: 0,
    lastActivityAt: 0,
    scrollReactCooldownUntil: 0,
    petStreak: 0,
    lastPetAt: 0,
    treatActive: false,
    treatX: 0,
    treatY: 0,
    treatVy: 0,
    treatLanded: false,
    dragTargetX: 0,
    dragTargetY: 0,
    dragVx: 0,
    dragLastClientX: 0,
    dragLastTime: 0,
    shakeUntil: 0,
    willParachute: false,
    parachuteOpenAt: 0,
    parachutePhase: 0,
    suppressClickUntil: 0,
    // Cached layout geometry (updated on mount, resize, and .site-shell ResizeObserver — zero reflow in tick)
    stageW: 1024,
    safeZones: [{ min: 16, max: 952 }] as Range[],
    // Render caches
    lastRow: 0,
    lastCol: 0,
    lastSleepingZ: false,
    lastParachute: false,
    lastCarriedUI: false,
    lastTransform: '',
    lastShadowTransform: '',
    lastShadowOpacity: '',
    lastTreatTransform: '',
    emoteSeq: 0,
    treatSeq: 0,
    leaveRequested: false
  });

  const emoteTimerRef = useRef<number | undefined>(undefined);
  const hintTimerRef = useRef<number | undefined>(undefined);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  const measureLayout = () => {
    const p = physRef.current;
    const stageW = isFooter
      ? stageRef.current?.clientWidth || Math.max(240, document.documentElement.clientWidth - 48)
      : document.documentElement.clientWidth || window.innerWidth;

    let contentBounds = null;
    if (!isFooter) {
      const el = document.querySelector('.site-shell main') ?? document.querySelector('.site-shell');
      if (el) {
        const rect = el.getBoundingClientRect();
        contentBounds = { left: rect.left, right: rect.right };
      }
    }

    p.stageW = stageW;
    p.safeZones = computeSafeRestZones(stageW, margin, isFooter, contentBounds);
    return stageW;
  };

  const dismissHint = () => {
    setShowHint(false);
    if (hintTimerRef.current) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = undefined;
    }
    try {
      window.localStorage.setItem(HINT_SEEN_KEY, '1');
    } catch {
      // Ignore storage errors.
    }
  };

  const syncFrame = (row: number, col: number) => {
    const p = physRef.current;
    if (row !== p.lastRow || col !== p.lastCol) {
      p.lastRow = row;
      p.lastCol = col;
      setFrame({ row, col });
    }
  };

  const syncFacing = (dir: 'left' | 'right') => {
    const p = physRef.current;
    if (p.facing !== dir) {
      p.facing = dir;
      setFacing(dir);
    }
  };

  const syncSleepZ = (val: boolean) => {
    const p = physRef.current;
    if (val !== p.lastSleepingZ) {
      p.lastSleepingZ = val;
      setShowSleepingZ(val);
    }
  };

  const syncParachute = (val: boolean) => {
    const p = physRef.current;
    if (val !== p.lastParachute) {
      p.lastParachute = val;
      setShowParachute(val);
    }
  };

  const syncCarriedUI = (val: boolean) => {
    const p = physRef.current;
    if (val !== p.lastCarriedUI) {
      p.lastCarriedUI = val;
      setIsCarriedUI(val);
    }
  };

  const triggerEmote = (
    symbol: EmoteState['symbol'],
    kind: EmoteState['kind'],
    durationMs = 950
  ) => {
    const id = ++physRef.current.emoteSeq;
    setEmote({ id, symbol, kind });
    if (emoteTimerRef.current) window.clearTimeout(emoteTimerRef.current);
    emoteTimerRef.current = window.setTimeout(() => {
      setEmote((curr) => (curr?.id === id ? null : curr));
    }, durationMs);
  };

  const enterMode = (next: PetMode, now: number, durationMs: number) => {
    const p = physRef.current;
    p.mode = next;
    p.modeStartedAt = now;
    p.modeEndsAt = now + durationMs;
    setModeLabel(next);
    if (next !== 'sleep') syncSleepZ(false);
    if (next !== 'parachute') syncParachute(false);
    syncCarriedUI(next === 'carried');
  };

  // Shared helper: walk out of the editorial content column to the nearest safe side margin.
  const evacuateToSafeMargin = (now: number) => {
    const p = physRef.current;
    const safeX = getNearestSafeRestX(p.x, p.stageW, margin, p.safeZones);
    p.targetX = safeX;
    syncFacing(safeX >= p.x ? 'right' : 'left');
    p.strideAccum = 0;
    p.moveCol = 0;
    enterMode('walk', now, 7000);
  };

  const dropTreatAt = (localX: number, initialDropHeight: number) => {
    const p = physRef.current;
    if (
      p.mode === 'carried' ||
      p.mode === 'leaving' ||
      p.mode === 'parachute' ||
      p.mode === 'falling'
    ) {
      return;
    }
    const now = performance.now();
    p.lastActivityAt = now;
    dismissHint();

    const tx = clampBound(localX - TREAT_WIDTH / 2, TREAT_WIDTH, p.stageW, margin);
    const initialY = -Math.min(72, Math.max(24, initialDropHeight));

    p.treatActive = true;
    p.treatX = tx;
    p.treatY = initialY;
    p.treatVy = -65;
    p.treatLanded = false;
    p.lastTreatTransform = '';

    const treatId = ++p.treatSeq;
    setTreat({ id: treatId, x: tx, initialY });

    const catCenter = p.x + PET_WIDTH / 2;
    const treatCenter = tx + TREAT_WIDTH / 2;
    const nextFacing: 'left' | 'right' = treatCenter >= catCenter ? 'right' : 'left';
    syncFacing(nextFacing);

    const mouthOffset = nextFacing === 'right' ? PET_WIDTH - 14 : 14;
    p.targetX = clampBound(treatCenter - mouthOffset, PET_WIDTH, p.stageW, margin);
    enterMode('treat-chase', now, 9500);

    if (p.y === 0) {
      p.vy = -155;
      p.scaleX = 0.92;
      p.scaleY = 1.1;
    }
    syncFrame(3, 0);
    triggerEmote('!', 'pop', 500);
  };

  // Preload carried/parachute sprite sheet quietly on mount so first pickup has zero frame flash.
  useEffect(() => {
    const img = new window.Image();
    img.src = CARRIED_SPRITE_URL;
  }, []);

  // Cleanup timers and any active drag listeners on unmount.
  useEffect(() => {
    return () => {
      if (emoteTimerRef.current) window.clearTimeout(emoteTimerRef.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      if (dragCleanupRef.current) dragCleanupRef.current();
    };
  }, []);

  // One-time discovery hint (reuses hintTimerRef so early interaction cancels showing it).
  useEffect(() => {
    if (leaving) return;
    let seen = false;
    try {
      seen = window.localStorage.getItem(HINT_SEEN_KEY) === '1';
    } catch {
      seen = true;
    }
    if (seen) return;

    hintTimerRef.current = window.setTimeout(() => {
      setShowHint(true);
      hintTimerRef.current = window.setTimeout(() => {
        dismissHint();
      }, 6200);
    }, 900);

    return () => {
      if (hintTimerRef.current) {
        window.clearTimeout(hintTimerRef.current);
        hintTimerRef.current = undefined;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Smooth leave transition when toggled OFF (mode updates happen inside the rAF tick loop).
  useEffect(() => {
    const p = physRef.current;
    p.leaveRequested = leaving;

    if (!leaving) return;

    if (dragCleanupRef.current) {
      dragCleanupRef.current();
      dragCleanupRef.current = null;
    }

    const safetyTimer = window.setTimeout(finishPetLeave, reducedMotion ? 0 : 1050);
    return () => window.clearTimeout(safetyTimer);
  }, [leaving, reducedMotion]);

  // Measure layout once on mount, on window resize, and whenever .site-shell changes width (route changes).
  useEffect(() => {
    const p = physRef.current;
    const now = performance.now();
    const stageW = measureLayout();
    const rightLanding = isFooter
      ? clampBound((stageW - PET_WIDTH) / 2, PET_WIDTH, stageW, margin)
      : getNearestSafeRestX(stageW - PET_WIDTH - 36, stageW, margin, p.safeZones);

    if (reducedMotion) {
      p.x = rightLanding;
      p.targetX = rightLanding;
      p.mode = 'sit';
    } else if (!isFooter) {
      p.x = stageW + 4;
      p.targetX = rightLanding;
      p.facing = 'left';
      p.mode = 'entering';
      p.modeStartedAt = now;
      p.modeEndsAt = now + 3200;
    } else {
      p.x = clampBound(stageW - PET_WIDTH - margin, PET_WIDTH, stageW, margin);
      p.targetX = rightLanding;
      p.facing = 'left';
      p.mode = 'entering';
      p.modeStartedAt = now;
      p.modeEndsAt = now + 2600;
    }

    const initialTransform = `translate3d(${p.x.toFixed(2)}px, 0px, 0)`;
    p.lastTransform = initialTransform;
    if (catNodeRef.current) catNodeRef.current.style.transform = initialTransform;

    const initialShadow = `translate3d(${(p.x + (PET_WIDTH - 34) / 2).toFixed(1)}px, 0px, 0) scaleX(1.000)`;
    p.lastShadowTransform = initialShadow;
    p.lastShadowOpacity = '0.130';
    if (shadowNodeRef.current) {
      shadowNodeRef.current.style.transform = initialShadow;
      shadowNodeRef.current.style.opacity = '0.130';
    }

    const syncBoundsAndEvacuate = () => {
      const nextW = measureLayout();
      p.x = clampBound(p.x, PET_WIDTH, nextW, margin);
      p.targetX = clampBound(p.targetX, PET_WIDTH, nextW, margin);
      if (p.treatActive) {
        p.treatX = clampBound(p.treatX, TREAT_WIDTH, nextW, margin);
      }
      if (
        !isFooter &&
        !reducedMotion &&
        !p.hovered &&
        isRestingMode(p.mode) &&
        !isInZones(p.x, p.safeZones)
      ) {
        evacuateToSafeMargin(performance.now());
      }
    };

    window.addEventListener('resize', syncBoundsAndEvacuate);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      const observedEl = isFooter
        ? stageRef.current
        : (document.querySelector('.site-shell') ?? document.querySelector('.site-shell main'));
      if (observedEl) {
        ro = new ResizeObserver(syncBoundsAndEvacuate);
        ro.observe(observedEl);
      }
    }

    return () => {
      window.removeEventListener('resize', syncBoundsAndEvacuate);
      ro?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFooter, margin, reducedMotion]);

  // Desktop viewport listeners: cursor curiosity, reading/scroll awareness, and treat drops.
  useEffect(() => {
    if (reducedMotion || isFooter) return;

    let lastScrollY = window.scrollY;
    let lastScrollTs = performance.now();

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const p = physRef.current;
      const now = performance.now();
      p.pointerX = e.clientX;
      p.pointerY = e.clientY;
      p.pointerMovedAt = now;
      p.lastActivityAt = now;
    };

    const handleKeyDown = () => {
      physRef.current.lastActivityAt = performance.now();
    };

    const handleScroll = () => {
      const p = physRef.current;
      const now = performance.now();
      const currY = window.scrollY;
      if (document.documentElement.dataset.scrollLock === 'true') {
        lastScrollY = currY;
        lastScrollTs = now;
        return;
      }
      const dtSec = Math.max(0.016, (now - lastScrollTs) / 1000);
      const speed = Math.abs(currY - lastScrollY) / dtSec;
      lastScrollY = currY;
      lastScrollTs = now;
      p.lastActivityAt = now;

      if (
        speed > FAST_SCROLL_PX_PER_SEC &&
        now >= p.scrollReactCooldownUntil &&
        (p.mode === 'sit' || p.mode === 'loaf') &&
        !p.hovered &&
        !p.treatActive
      ) {
        p.scrollReactCooldownUntil = now + SCROLL_REACT_COOLDOWN_MS;
        enterMode('alert', now, 750);
        syncFrame(3, 0);
        triggerEmote('?', 'pop', 520);
      }
    };

    const handleDocumentClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.detail > 1) return;
      const p = physRef.current;
      if (performance.now() < p.suppressClickUntil) return;
      if (p.mode === 'carried' || p.mode === 'leaving') return;
      if (isInteractiveTarget(e.target)) return;
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed) return;

      dropTreatAt(e.clientX, window.innerHeight - e.clientY);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('keydown', handleKeyDown, { passive: true });
    document.addEventListener('click', handleDocumentClick);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('click', handleDocumentClick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, isFooter]);

  // Main 60/120fps physics + organic state machine loop (zero DOM layout reads inside tick).
  useEffect(() => {
    if (reducedMotion) return;

    const p = physRef.current;
    const now0 = performance.now();
    p.lastActivityAt = now0;
    p.nextBlinkAt = now0 + randomRange(1600, 3400);
    p.nextTailAt = now0 + randomRange(1500, 3000);
    p.nextLoafBlinkAt = now0 + randomRange(2200, 4400);

    let rafId = 0;
    let lastTs = now0;

    const enterRestOrEvacuate = (
      preferredRest: 'sit' | 'loaf' | 'stretch' | 'sleep',
      now: number
    ) => {
      if (!isFooter && !p.hovered && !isInZones(p.x, p.safeZones)) {
        evacuateToSafeMargin(now);
        return;
      }

      if (preferredRest === 'sleep') {
        enterMode('sleep', now, randomRange(9000, 15000));
      } else if (preferredRest === 'loaf') {
        p.loafDrowsy = false;
        p.nextLoafBlinkAt = now + randomRange(1800, 3800);
        enterMode('loaf', now, randomRange(5200, 9200));
        syncFrame(4, 0);
      } else if (preferredRest === 'stretch') {
        enterMode('stretch', now, 2150);
      } else {
        p.blinkStage = 0;
        p.nextBlinkAt = now + randomRange(1400, 3200);
        enterMode('sit', now, randomRange(3400, 6200));
        syncFrame(0, 0);
      }
    };

    const chooseNextAutonomousMode = (now: number) => {
      if (!isFooter && !isInZones(p.x, p.safeZones)) {
        evacuateToSafeMargin(now);
        return;
      }

      const roll = Math.random();
      const userQuietlyReading = !isFooter && now - p.lastActivityAt > IDLE_NAP_MS;

      if (p.mode === 'sleep') {
        if (userQuietlyReading && roll < 0.65) {
          p.modeEndsAt = now + randomRange(8000, 14000);
          return;
        }
        enterMode('wake', now, 950);
        return;
      }

      if (p.mode === 'wake') {
        enterRestOrEvacuate(roll < 0.68 ? 'stretch' : 'sit', now);
        return;
      }

      if (p.mode === 'loaf') {
        if (userQuietlyReading || roll < 0.48) {
          enterRestOrEvacuate('sleep', now);
          return;
        }
        if (roll < 0.68) {
          enterRestOrEvacuate('stretch', now);
          return;
        }
      }

      if (userQuietlyReading) {
        enterRestOrEvacuate(roll < 0.45 ? 'loaf' : 'sleep', now);
        return;
      }

      if (roll < 0.22) {
        enterRestOrEvacuate('loaf', now);
      } else if (roll < 0.42) {
        enterRestOrEvacuate('sleep', now);
      } else if (roll < 0.58) {
        enterRestOrEvacuate('sit', now);
      } else if (roll < 0.68) {
        enterRestOrEvacuate('stretch', now);
      } else {
        const isRun = !isFooter && roll > 0.88;
        const candidate = pickRandomSafeRestX(p.stageW, p.x, margin, p.safeZones, isRun);
        p.targetX = candidate;
        syncFacing(candidate >= p.x ? 'right' : 'left');
        p.strideAccum = 0;
        p.moveCol = 0;
        enterMode(isRun ? 'run' : 'walk', now, 9500);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      const stageW = p.stageW;

      // 0. Lifecycle leave / cancel-leave transitions
      if (p.leaveRequested && p.mode !== 'leaving') {
        p.treatActive = false;
        setTreat(null);
        p.y = 0;
        p.vy = 0;
        p.tilt = 0;
        const exitRight = p.x + PET_WIDTH / 2 >= stageW / 2;
        p.targetX = exitRight ? stageW + 8 : -PET_WIDTH - 8;
        syncFacing(exitRight ? 'right' : 'left');
        enterMode('leaving', now, 950);
      } else if (!p.leaveRequested && p.mode === 'leaving') {
        evacuateToSafeMargin(now);
      }

      // 1. Dropped fish treat gravity & settle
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
        const nextTreatTransform = `translate3d(${p.treatX.toFixed(1)}px, ${p.treatY.toFixed(1)}px, 0)`;
        if (nextTreatTransform !== p.lastTreatTransform) {
          p.lastTreatTransform = nextTreatTransform;
          treatNodeRef.current.style.transform = nextTreatTransform;
        }
      }

      // 2. Airborne (carried / falling / parachute) vs grounded physics
      if (p.mode === 'carried') {
        const followRate = Math.min(1, dt * 24);
        p.x += (p.dragTargetX - p.x) * followRate;
        p.y += (p.dragTargetY - p.y) * followRate;
        p.vx = 0;
        p.vy = 0;

        const targetTilt = clamp(-p.dragVx * 0.032, -22, 22);
        p.tilt += (targetTilt - p.tilt) * Math.min(1, dt * 12);
        p.dragVx *= Math.max(0, 1 - dt * 10);

        if (now < p.shakeUntil) {
          syncFrame(5, 2);
        } else {
          syncFrame(5, Math.floor((now - p.modeStartedAt) / 240) % 2);
        }
      } else if (p.mode === 'falling') {
        p.vy += GRAVITY * 0.85 * dt;
        p.x = clampBound(p.x + p.vx * dt, PET_WIDTH, stageW, margin);
        p.y += p.vy * dt;
        p.vx *= Math.max(0, 1 - dt * 2.2);
        p.tilt += (clamp(-p.vx * 0.04, -14, 14) - p.tilt) * Math.min(1, dt * 10);
        syncFrame(5, 2);

        if (p.willParachute && now >= p.parachuteOpenAt && p.y < -36) {
          p.vy = Math.min(p.vy, PARACHUTE_DESCENT_SPEED);
          p.parachutePhase = 0;
          p.scaleX = 0.92;
          p.scaleY = 1.09;
          enterMode('parachute', now, 18000);
          syncParachute(true);
          syncFrame(5, 3);
          triggerEmote('♪', 'float', 950);
        } else if (p.y >= 0) {
          p.y = 0;
          p.vy = 0;
          p.vx = 0;
          p.tilt = 0;
          p.scaleX = 1.13;
          p.scaleY = 0.87;
          enterRestOrEvacuate('sit', now);
        }
      } else if (p.mode === 'parachute') {
        p.parachutePhase += dt * 2.65;
        p.vy += (PARACHUTE_DESCENT_SPEED - p.vy) * Math.min(1, dt * 7);
        p.vx += (Math.cos(p.parachutePhase) * 34 - p.vx) * Math.min(1, dt * 4);
        p.x = clampBound(p.x + p.vx * dt, PET_WIDTH, stageW, margin);
        p.y += p.vy * dt;
        p.tilt += (Math.sin(p.parachutePhase) * 11.5 - p.tilt) * Math.min(1, dt * 10);

        syncParachute(true);
        syncFrame(5, 3);

        if (p.y >= 0) {
          p.y = 0;
          p.vy = 0;
          p.vx = 0;
          p.tilt = 0;
          p.scaleX = 1.12;
          p.scaleY = 0.88;
          syncParachute(false);
          triggerEmote('✦', 'float', 850);
          enterMode('petted', now, 580);
          syncFrame(3, 3);
        }
      } else {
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
        p.tilt += (0 - p.tilt) * Math.min(1, dt * 13);
        if (Math.abs(p.tilt) < 0.05) p.tilt = 0;

        // 3. Gentle cursor curiosity near the bottom edge (desktop viewport mode only)
        if (!isFooter && p.mode !== 'entering' && p.mode !== 'leaving') {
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
            p.mode !== 'stretch' &&
            p.mode !== 'sleep' &&
            p.mode !== 'wake'
          ) {
            const catCenter = p.x + PET_WIDTH / 2;
            const dxToCursor = p.pointerX - catCenter;
            const absDist = Math.abs(dxToCursor);

            if (p.mode === 'sit' || p.mode === 'loaf' || p.mode === 'alert') {
              if (absDist > 24) syncFacing(dxToCursor >= 0 ? 'right' : 'left');
              if (absDist > CURSOR_WAKE_DIST_PX && now >= p.cursorCooldownUntil) {
                const stopX = clampBound(
                  p.pointerX - PET_WIDTH / 2 - Math.sign(dxToCursor) * CURSOR_STOP_BUFFER_PX,
                  PET_WIDTH,
                  stageW,
                  margin
                );
                p.targetX = stopX;
                syncFacing(stopX >= p.x ? 'right' : 'left');
                enterMode('cursor-chase', now, 4200);
              }
            } else if (p.mode === 'cursor-chase') {
              const stopX = clampBound(
                p.pointerX - PET_WIDTH / 2 - Math.sign(dxToCursor || 1) * CURSOR_STOP_BUFFER_PX,
                PET_WIDTH,
                stageW,
                margin
              );
              if (Math.abs(stopX - p.x) > 18) p.targetX = stopX;
            }
          }
        }

        // 4. Locomotion & idle state machine
        if (p.hovered && (p.mode === 'walk' || p.mode === 'run' || p.mode === 'cursor-chase')) {
          enterMode('sit', now, 2600);
        }

        if (isLocomotingMode(p.mode)) {
          const dist = p.targetX - p.x;
          const absDist = Math.abs(dist);
          const dir = dist >= 0 ? 1 : -1;

          const isFastMode =
            p.mode === 'run' ||
            p.mode === 'leaving' ||
            p.mode === 'treat-chase' ||
            (p.mode === 'cursor-chase' && absDist > 155);

          const maxSpeed = isFastMode ? RUN_MAX_SPEED : WALK_MAX_SPEED;
          const accel = isFastMode ? RUN_ACCEL : WALK_ACCEL;
          const desiredVx =
            p.mode === 'leaving'
              ? dir * maxSpeed
              : dir * Math.min(maxSpeed, Math.sqrt(2 * BRAKE_DECEL * absDist));

          const dv = desiredVx - p.vx;
          const maxDeltaV = (Math.abs(desiredVx) > Math.abs(p.vx) ? accel : BRAKE_DECEL) * dt;
          p.vx = Math.abs(dv) <= maxDeltaV ? desiredVx : p.vx + Math.sign(dv) * maxDeltaV;

          const prevX = p.x;
          p.x =
            p.mode === 'entering' || p.mode === 'leaving'
              ? p.x + p.vx * dt
              : clampBound(p.x + p.vx * dt, PET_WIDTH, stageW, margin);
          const moved = Math.abs(p.x - prevX);

          if (Math.abs(p.vx) > 6) syncFacing(p.vx >= 0 ? 'right' : 'left');

          const speedAbs = Math.abs(p.vx);
          const useRunRow =
            p.mode === 'run' ||
            p.mode === 'leaving' ||
            (p.mode === 'treat-chase' && (absDist > 14 || speedAbs > 24)) ||
            (p.mode === 'cursor-chase' && speedAbs > WALK_MAX_SPEED * 1.15);

          if (
            p.mode === 'treat-chase' &&
            absDist < 6 &&
            speedAbs < 18 &&
            !p.treatLanded &&
            p.treatY < -6
          ) {
            p.vx = 0;
            syncFrame(3, 0);
          } else {
            const stridePx = useRunRow ? RUN_STRIDE_PX : WALK_STRIDE_PX;
            p.strideAccum += moved;
            if (p.strideAccum >= stridePx) {
              p.strideAccum %= stridePx;
              p.moveCol = (p.moveCol + 1) % COLS;
            }
            syncFrame(useRunRow ? 2 : 1, p.moveCol);
          }

          if (p.mode === 'leaving') {
            if (p.x <= -PET_WIDTH - 4 || p.x >= stageW + 4 || now >= p.modeEndsAt) {
              finishPetLeave();
              return;
            }
          } else if (absDist < 4 && speedAbs < 16) {
            if (p.mode === 'treat-chase') {
              if (p.treatLanded || p.treatY >= -6) {
                p.x = clampBound(p.targetX, PET_WIDTH, stageW, margin);
                p.vx = 0;
                enterMode('treat-eat', now, 1150);
                p.scaleX = 1.09;
                p.scaleY = 0.91;
              }
            } else {
              p.x = clampBound(p.targetX, PET_WIDTH, stageW, margin);
              p.vx = 0;
              if (p.mode === 'entering') {
                p.vy = -120;
                p.scaleX = 0.93;
                p.scaleY = 1.08;
                triggerEmote('♥', 'float', 850);
                enterRestOrEvacuate('sit', now);
              } else if (p.mode === 'cursor-chase') {
                p.cursorCooldownUntil = now + 2600;
                enterMode('alert', now, 1100);
                syncFrame(3, 0);
              } else {
                enterRestOrEvacuate(Math.random() < 0.34 ? 'loaf' : 'sit', now);
              }
            }
          } else if (now >= p.modeEndsAt && p.mode !== 'treat-chase') {
            enterRestOrEvacuate('sit', now);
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
              syncFrame(3, 1);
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
              syncFrame(3, 3);
              if (now >= p.modeEndsAt) enterRestOrEvacuate('sit', now);
            }
          } else if (p.mode === 'petted') {
            syncFrame(3, 3);
            if (now >= p.modeEndsAt) {
              if (p.treatActive) {
                enterMode('treat-chase', now, 9500);
              } else if (p.petStreak >= 3) {
                p.petStreak = 0;
                enterRestOrEvacuate('stretch', now);
              } else {
                enterRestOrEvacuate('sit', now);
              }
            }
          } else if (p.mode === 'alert') {
            syncFrame(3, 0);
            if (now >= p.modeEndsAt && !p.hovered) enterRestOrEvacuate('sit', now);
          } else if (p.mode === 'loaf') {
            if (!isFooter && !p.hovered && !isInZones(p.x, p.safeZones)) {
              evacuateToSafeMargin(now);
            } else if (now >= p.modeEndsAt && !p.hovered) {
              chooseNextAutonomousMode(now);
            } else if (now >= p.nextLoafBlinkAt) {
              p.loafDrowsy = !p.loafDrowsy;
              p.nextLoafBlinkAt = p.loafDrowsy
                ? now + randomRange(320, 620)
                : now + randomRange(2200, 4400);
              syncFrame(4, p.loafDrowsy ? 1 : 0);
            }
          } else if (p.mode === 'sit') {
            if (!isFooter && !p.hovered && !isInZones(p.x, p.safeZones)) {
              evacuateToSafeMargin(now);
            } else if (now >= p.modeEndsAt && !p.hovered) {
              chooseNextAutonomousMode(now);
            } else if (p.blinkStage === 0 && now >= p.nextBlinkAt) {
              p.blinkStage = 1;
              p.blinkStepAt = now + 70;
              syncFrame(0, 2);
            } else if (p.blinkStage === 1 && now >= p.blinkStepAt) {
              p.blinkStage = 2;
              p.blinkStepAt = now + 125;
              syncFrame(0, 3);
            } else if (p.blinkStage === 2 && now >= p.blinkStepAt) {
              p.blinkStage = 3;
              p.blinkStepAt = now + 70;
              syncFrame(0, 2);
            } else if (p.blinkStage === 3 && now >= p.blinkStepAt) {
              p.blinkStage = 0;
              p.nextBlinkAt = now + randomRange(2400, 5200);
              syncFrame(0, p.tailAlt ? 1 : 0);
            } else if (p.blinkStage === 0 && now >= p.nextTailAt) {
              p.tailAlt = !p.tailAlt;
              p.nextTailAt = now + randomRange(1700, 3400);
              syncFrame(0, p.tailAlt ? 1 : 0);
            }
          } else if (p.mode === 'stretch') {
            const elapsed = now - p.modeStartedAt;
            if (now >= p.modeEndsAt) {
              enterRestOrEvacuate('sit', now);
            } else if (elapsed < 280) {
              syncFrame(3, 0);
            } else if (elapsed < 760) {
              syncFrame(3, 1);
            } else if (elapsed < 1620) {
              syncFrame(3, 2);
            } else {
              syncFrame(3, 1);
            }
          } else if (p.mode === 'sleep') {
            const elapsed = now - p.modeStartedAt;
            if (now >= p.modeEndsAt) {
              chooseNextAutonomousMode(now);
            } else if (elapsed < 650) {
              syncFrame(4, 0);
              syncSleepZ(false);
            } else if (elapsed < 1500) {
              syncFrame(4, 1);
              syncSleepZ(false);
            } else {
              syncFrame(4, Math.floor((elapsed - 1500) / 1850) % 2 === 0 ? 2 : 3);
              syncSleepZ(true);
            }
          } else if (p.mode === 'wake') {
            const elapsed = now - p.modeStartedAt;
            syncSleepZ(false);
            if (now >= p.modeEndsAt) {
              chooseNextAutonomousMode(now);
            } else {
              syncFrame(4, elapsed < 450 ? 1 : 0);
            }
          }
        }
      }

      // Unified squash-and-stretch spring return (snaps cleanly to 1 to avoid endless float drift)
      const springRate = Math.min(1, dt * 13);
      if (p.scaleX !== 1) {
        p.scaleX += (1 - p.scaleX) * springRate;
        if (Math.abs(1 - p.scaleX) < 0.001) p.scaleX = 1;
      }
      if (p.scaleY !== 1) {
        p.scaleY += (1 - p.scaleY) * springRate;
        if (Math.abs(1 - p.scaleY) < 0.001) p.scaleY = 1;
      }

      // 5. Commit GPU transforms ONLY when values changed (0 DOM writes while idle)
      if (catNodeRef.current) {
        const runAirborneLift =
          isLocomotingMode(p.mode) && p.y === 0 && p.lastRow === 2 && (p.lastCol === 1 || p.lastCol === 2)
            ? -2
            : 0;
        const renderY = p.y + runAirborneLift;
        const rotPart = Math.abs(p.tilt) >= 0.05 ? ` rotate(${p.tilt.toFixed(2)}deg)` : '';
        const scalePart =
          Math.abs(p.scaleX - 1) >= 0.002 || Math.abs(p.scaleY - 1) >= 0.002
            ? ` scale(${p.scaleX.toFixed(3)}, ${p.scaleY.toFixed(3)})`
            : '';
        const nextTransform = `translate3d(${p.x.toFixed(2)}px, ${renderY.toFixed(2)}px, 0)${rotPart}${scalePart}`;
        if (nextTransform !== p.lastTransform) {
          p.lastTransform = nextTransform;
          catNodeRef.current.style.transform = nextTransform;
        }
      }

      if (shadowNodeRef.current) {
        const altFactor = Math.max(0.32, 1 - Math.max(0, -p.y) / 360);
        const postureScale =
          p.mode === 'sleep' || p.mode === 'loaf'
            ? 1.16
            : p.mode === 'carried' || p.mode === 'parachute' || p.mode === 'falling'
              ? 0.78
              : 1;
        const nextShadow = `translate3d(${(p.x + (PET_WIDTH - 34) / 2).toFixed(1)}px, 0px, 0) scaleX(${(altFactor * postureScale).toFixed(3)})`;
        const nextOpacity = (0.13 * altFactor).toFixed(3);
        if (nextShadow !== p.lastShadowTransform) {
          p.lastShadowTransform = nextShadow;
          shadowNodeRef.current.style.transform = nextShadow;
        }
        if (nextOpacity !== p.lastShadowOpacity) {
          p.lastShadowOpacity = nextOpacity;
          shadowNodeRef.current.style.opacity = nextOpacity;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, isFooter, margin]);

  const handlePet = () => {
    const p = physRef.current;
    const now = performance.now();
    if (now < p.suppressClickUntil || p.mode === 'carried' || p.mode === 'leaving') return;

    p.lastActivityAt = now;
    dismissHint();

    if (reducedMotion) {
      syncFrame(3, 3);
      triggerEmote('♥', 'float', 950);
      return;
    }

    p.petStreak = now - p.lastPetAt < 2600 ? p.petStreak + 1 : 1;
    p.lastPetAt = now;

    if (p.mode === 'parachute') {
      p.vy = -55;
      p.scaleX = 0.92;
      p.scaleY = 1.09;
      triggerEmote(p.petStreak >= 3 ? '♪' : '♥', 'float', 950);
      return;
    }

    if (p.mode === 'falling') {
      if (p.willParachute && p.y < -36) {
        p.vy = Math.min(p.vy, PARACHUTE_DESCENT_SPEED);
        p.parachutePhase = 0;
        p.scaleX = 0.92;
        p.scaleY = 1.09;
        enterMode('parachute', now, 18000);
        syncParachute(true);
        syncFrame(5, 3);
      }
      triggerEmote(p.petStreak >= 3 ? '♪' : '♥', 'float', 950);
      return;
    }

    p.vx = 0;
    if (p.y === 0) {
      p.vy = p.petStreak >= 3 ? -235 : -175;
      p.scaleX = 0.9;
      p.scaleY = 1.12;
    }

    enterMode('petted', now, 980);
    syncFrame(3, 3);
    triggerEmote(p.petStreak >= 3 ? '♪' : '♥', 'float', 950);
  };

  const handleCatPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || leaving || !e.isPrimary) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const p = physRef.current;
    if (p.mode === 'leaving') return;

    // Clean up any stale drag listeners before starting a new gesture.
    dragCleanupRef.current?.();

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const pointerType = e.pointerType;
    const pointerId = e.pointerId;
    let carried = false;
    let cancelled = false;
    let touchPreventAttached = false;

    const computeCarryCoords = (clientX: number, clientY: number) => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (isFooter) {
        const stageLeft = rect?.left ?? 0;
        const stageBottom = rect?.bottom ?? window.innerHeight;
        return {
          x: clampBound(clientX - stageLeft - PET_WIDTH / 2, PET_WIDTH, p.stageW, margin),
          y: clamp(clientY - (stageBottom - CARRIED_HEIGHT + 16), -180, 0)
        };
      }
      const floorY = rect?.bottom ?? window.innerHeight;
      const maxLift = -(window.innerHeight - CARRIED_HEIGHT - 44);
      return {
        x: clampBound(clientX - PET_WIDTH / 2, PET_WIDTH, p.stageW, margin),
        y: clamp(clientY - (floorY - CARRIED_HEIGHT + 16), maxLift, 0)
      };
    };

    const handleTouchMovePrevent = (ev: TouchEvent) => {
      if (carried && ev.cancelable) ev.preventDefault();
    };

    const beginCarry = (clientX: number, clientY: number) => {
      if (carried || cancelled) return;
      carried = true;
      dismissHint();

      if (pointerType !== 'mouse' && !touchPreventAttached) {
        touchPreventAttached = true;
        window.addEventListener('touchmove', handleTouchMovePrevent, { passive: false });
      }

      const now = performance.now();
      p.lastActivityAt = now;
      p.hovered = false;
      p.treatActive = false;
      setTreat(null);

      const coords = computeCarryCoords(clientX, clientY);
      p.dragTargetX = coords.x;
      p.dragTargetY = Math.min(coords.y, -12);
      p.dragLastClientX = clientX;
      p.dragLastTime = now;
      p.dragVx = 0;
      p.shakeUntil = 0;
      p.scaleX = 0.88;
      p.scaleY = 1.14;

      enterMode('carried', now, 60_000);
      syncFrame(5, 0);
      triggerEmote('!', 'pop', 480);
    };

    const longPressTimer = window.setTimeout(() => {
      beginCarry(startClientX, startClientY);
    }, LONG_PRESS_MS);

    const releaseCarry = () => {
      const wasCarried = carried;
      cleanup();
      if (!wasCarried) return;

      const now = performance.now();
      p.suppressClickUntil = now + 260;
      p.lastActivityAt = now;

      const dropHeight = -p.y;
      const minChuteHeight = isFooter ? PARACHUTE_MIN_HEIGHT_MOBILE : PARACHUTE_MIN_HEIGHT_DESKTOP;
      p.vx = clamp(p.dragVx * 0.22, -135, 135);

      if (dropHeight >= minChuteHeight) {
        p.willParachute = true;
        p.vy = 20;
        p.parachuteOpenAt = now + PARACHUTE_OPEN_DELAY_MS;
        enterMode('falling', now, 8000);
        syncFrame(5, 2);
        triggerEmote('!', 'pop', 420);
      } else if (dropHeight > 6) {
        p.willParachute = false;
        p.vy = 0;
        enterMode('falling', now, 4000);
        syncFrame(5, 2);
      } else {
        p.y = 0;
        p.vy = 0;
        p.vx = 0;
        p.tilt = 0;
        p.scaleX = 1.1;
        p.scaleY = 0.9;
        if (!isFooter && !isInZones(p.x, p.safeZones)) {
          evacuateToSafeMargin(now);
        } else {
          enterMode('sit', now, randomRange(3200, 5600));
          syncFrame(0, 0);
        }
      }
    };

    const handleMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      const dist = Math.hypot(ev.clientX - startClientX, ev.clientY - startClientY);

      if (!carried) {
        if (pointerType === 'mouse' && dist >= DRAG_THRESHOLD_PX) {
          window.clearTimeout(longPressTimer);
          beginCarry(ev.clientX, ev.clientY);
        } else if (pointerType !== 'mouse' && dist >= TOUCH_SCROLL_CANCEL_PX) {
          cancelled = true;
          cleanup();
          return;
        }
      }

      if (carried) {
        if (ev.cancelable) ev.preventDefault();
        const now = performance.now();
        const dtSec = Math.max(0.008, (now - p.dragLastTime) / 1000);
        const instVx = (ev.clientX - p.dragLastClientX) / dtSec;
        p.dragVx = p.dragVx * 0.55 + instVx * 0.45;
        p.dragLastClientX = ev.clientX;
        p.dragLastTime = now;

        const coords = computeCarryCoords(ev.clientX, ev.clientY);
        p.dragTargetX = coords.x;
        p.dragTargetY = coords.y;

        if (Math.abs(p.dragVx) > 25) syncFacing(p.dragVx >= 0 ? 'right' : 'left');
        if (Math.abs(p.dragVx) > SHAKE_SPEED_THRESHOLD && now > p.shakeUntil) {
          p.shakeUntil = now + 420;
          triggerEmote('?', 'pop', 480);
        }
      }
    };

    const handleUp = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      releaseCarry();
    };

    const cleanup = () => {
      window.clearTimeout(longPressTimer);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      window.removeEventListener('blur', releaseCarry);
      if (touchPreventAttached) {
        touchPreventAttached = false;
        window.removeEventListener('touchmove', handleTouchMovePrevent);
      }
      if (dragCleanupRef.current === cleanup) dragCleanupRef.current = null;
    };

    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', handleMove, { passive: false });
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    window.addEventListener('blur', releaseCarry);
  };

  const handleCatKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (reducedMotion || leaving) return;
    if (e.key === 't' || e.key === 'T') {
      e.preventDefault();
      const p = physRef.current;
      const offset = p.x < p.stageW / 2 ? randomRange(90, 180) : -randomRange(90, 180);
      dropTreatAt(clampBound(p.x + offset, TREAT_WIDTH, p.stageW, margin), 56);
    }
  };

  const handleFooterStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFooter || reducedMotion || leaving || e.detail > 1) return;
    if (performance.now() < physRef.current.suppressClickUntil) return;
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

  const isAirborneSprite = activeFrame.row === 5;
  const flipHorizontal = facing === 'left';
  const headSideClass = facing === 'right' ? 'right-1.5' : 'left-1.5';
  const zzzSideClass = facing === 'right' ? 'right-1' : 'left-1';
  const emoteTopClass = isAirborneSprite ? '-top-6' : '-top-2.5';

  const spriteStyle: React.CSSProperties = {
    backgroundImage: `url(${isAirborneSprite ? CARRIED_SPRITE_URL : SPRITE_URL})`,
    backgroundSize: `${COLS * PET_WIDTH}px ${isAirborneSprite ? CARRIED_HEIGHT : ROWS * PET_HEIGHT}px`,
    backgroundPosition: `-${activeFrame.col * PET_WIDTH}px -${isAirborneSprite ? 0 : activeFrame.row * PET_HEIGHT}px`,
    imageRendering: 'pixelated',
    transform: flipHorizontal ? 'scaleX(-1)' : undefined
  };

  return (
    <div
      ref={stageRef}
      role="region"
      aria-label="Desk cat companion"
      onClick={isFooter ? handleFooterStageClick : undefined}
      className={
        isFooter
          ? 'relative mt-3 flex h-[54px] w-full items-end overflow-x-clip overflow-y-visible leading-none md:hidden'
          : 'pointer-events-none fixed inset-x-0 bottom-0 z-40 hidden items-end overflow-x-clip overflow-y-visible leading-none md:flex'
      }
      style={isFooter ? undefined : { paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {showHint && !leaving && (
        <button
          type="button"
          data-desk-pet-ui="true"
          onClick={dismissHint}
          className={`desk-pet-hint pointer-events-auto absolute z-10 cursor-pointer rounded-full border border-[var(--line-subtle)] bg-[var(--surface-subtle)] px-3 py-1 font-body text-[11.5px] leading-snug text-[var(--text-secondary)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--text-heading)] ${
            isFooter ? '-top-8 left-1/2 -translate-x-1/2 whitespace-nowrap' : 'right-4 bottom-14'
          }`}
        >
          {isFooter
            ? 'Tap to pet, hold to lift, or tap strip for a treat'
            : 'Click to pet, hold to lift, or click space for a treat'}
        </button>
      )}

      {!reducedMotion && (
        <div
          ref={shadowNodeRef}
          aria-hidden="true"
          className={`pointer-events-none left-0 h-[5px] w-[34px] rounded-full bg-[var(--text-heading)] will-change-transform ${
            isFooter ? 'absolute bottom-0' : 'fixed'
          }`}
          style={{
            ...(isFooter ? {} : { bottom: 'env(safe-area-inset-bottom, 0px)' }),
            opacity: 0.13
          }}
        />
      )}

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

      <div
        ref={catNodeRef}
        className="pointer-events-auto relative block shrink-0 will-change-transform"
        style={{
          width: PET_WIDTH,
          height: PET_HEIGHT,
          transformOrigin: showParachute
            ? 'center -44px'
            : isCarriedUI
              ? 'center -2px'
              : 'center bottom'
        }}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') physRef.current.hovered = true;
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') physRef.current.hovered = false;
        }}
      >
        {showParachute && !reducedMotion && (
          <div
            aria-hidden="true"
            className="desk-pet-chute-open pointer-events-none absolute left-1/2 z-0 -translate-x-1/2"
            style={{ bottom: CARRIED_HEIGHT - 16, width: CHUTE_WIDTH, height: CHUTE_HEIGHT }}
          >
            <ParachuteGlyph />
          </div>
        )}

        {emote && (
          <span
            key={emote.id}
            aria-hidden="true"
            className={`${
              emote.kind === 'pop' ? 'desk-pet-pop' : 'desk-pet-float'
            } pointer-events-none absolute z-20 ${emoteTopClass} ${headSideClass} font-mono text-[12px] font-semibold leading-none text-[var(--text-heading)]`}
          >
            {emote.symbol}
          </span>
        )}

        {showSleepingZ && !emote && !reducedMotion && (
          <span
            aria-hidden="true"
            className={`desk-pet-zzz pointer-events-none absolute top-2 z-20 ${zzzSideClass} font-mono text-[10px] leading-none text-[var(--text-nav)]`}
          >
            z
          </span>
        )}

        <button
          type="button"
          data-desk-pet-ui="true"
          onClick={handlePet}
          onPointerDown={handleCatPointerDown}
          onKeyDown={handleCatKeyDown}
          onContextMenu={(e) => e.preventDefault()}
          aria-label={`Pet or lift the desk cat (currently ${reducedMotion ? 'napping' : MODE_LABELS[modeLabel]}). Press T to toss a treat.`}
          className={`absolute bottom-0 left-0 z-10 block select-none border-0 bg-transparent p-0 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-heading)] ${
            isCarriedUI ? 'cursor-grabbing' : reducedMotion ? 'cursor-pointer' : 'cursor-grab'
          }`}
          style={{ width: PET_WIDTH, height: isAirborneSprite ? CARRIED_HEIGHT : PET_HEIGHT }}
        >
          <span
            aria-hidden="true"
            className="block h-full w-full bg-no-repeat dark:brightness-[0.94]"
            style={spriteStyle}
          />
        </button>
      </div>
    </div>
  );
}
