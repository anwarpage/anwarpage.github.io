export const PET_WIDTH = 56;
export const PET_HEIGHT = 48;
export const CARRIED_HEIGHT = 64;
export const VIEWPORT_EDGE_MARGIN = 16;
export const FOOTER_EDGE_MARGIN = 4;
export const CONTENT_CLEARANCE_PX = 14;

export interface Range {
  min: number;
  max: number;
}

export interface ContentBounds {
  left: number;
  right: number;
}

export function randomRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

export function clampBound(x: number, itemWidth: number, stageWidth: number, margin: number): number {
  const maxX = Math.max(margin, stageWidth - itemWidth - margin);
  return Math.min(Math.max(x, margin), maxX);
}

// Compute safe resting ranges outside the main editorial content column on desktop
// so the cat never loafs, sits, stretches, or sleeps over reading content or footer controls.
export function computeSafeRestZones(
  stageW: number,
  margin: number,
  isFooter: boolean,
  contentBounds?: ContentBounds | null
): Range[] {
  const minX = margin;
  const maxX = Math.max(margin, stageW - PET_WIDTH - margin);
  if (isFooter) return [{ min: minX, max: maxX }];

  if (contentBounds) {
    const zones: Range[] = [];
    const leftMax = Math.min(maxX, contentBounds.left - CONTENT_CLEARANCE_PX - PET_WIDTH);
    if (leftMax >= minX) {
      zones.push({ min: minX, max: leftMax });
    }
    const rightMin = Math.max(minX, contentBounds.right + CONTENT_CLEARANCE_PX);
    if (maxX >= rightMin) {
      zones.push({ min: rightMin, max: maxX });
    }
    if (zones.length > 0) return zones;
  }

  // Fallback for narrow desktop viewports or wide gallery pages: hug outer edges instead of center.
  const edgeSpan = Math.min(20, Math.max(0, (maxX - minX) / 4));
  return [
    { min: minX, max: minX + edgeSpan },
    { min: maxX - edgeSpan, max: maxX }
  ];
}

export function isInZones(x: number, zones: Range[]): boolean {
  return zones.some((z) => x >= z.min - 4 && x <= z.max + 4);
}

export function getNearestSafeRestX(
  x: number,
  stageW: number,
  margin: number,
  zones: Range[],
  rand: () => number = Math.random
): number {
  let bestX = clampBound(x, PET_WIDTH, stageW, margin);
  let bestDist = Infinity;

  for (const z of zones) {
    const clamped = clamp(x, z.min, z.max);
    const d = Math.abs(clamped - x);
    if (d < bestDist) {
      bestDist = d;
      const span = z.max - z.min;
      const inset = Math.min(28, span * 0.35);
      if (clamped === z.max && span > 12) {
        bestX = z.max - (4 + rand() * (inset - 4));
      } else if (clamped === z.min && span > 12) {
        bestX = z.min + (4 + rand() * (inset - 4));
      } else {
        bestX = clamped;
      }
    }
  }
  return clampBound(bestX, PET_WIDTH, stageW, margin);
}

export function pickRandomSafeRestX(
  stageW: number,
  currentX: number,
  margin: number,
  zones: Range[],
  preferFar: boolean,
  rand: () => number = Math.random
): number {
  if (zones.length === 0) return clampBound(currentX, PET_WIDTH, stageW, margin);

  let chosen = zones[Math.floor(rand() * zones.length)];
  if (zones.length > 1) {
    const sorted = [...zones].sort(
      (a, b) => Math.abs((b.min + b.max) / 2 - currentX) - Math.abs((a.min + a.max) / 2 - currentX)
    );
    if (preferFar) {
      chosen = sorted[0];
    } else if (rand() < 0.62) {
      chosen = sorted[sorted.length - 1];
    }
  }

  let candidate = chosen.min + rand() * (chosen.max - chosen.min);
  if (Math.abs(candidate - currentX) < 36) {
    const other = zones.find((z) => z !== chosen) ?? chosen;
    candidate =
      other !== chosen
        ? other.min + rand() * (other.max - other.min)
        : Math.abs(chosen.max - currentX) >= Math.abs(chosen.min - currentX)
          ? chosen.max
          : chosen.min;
  }

  return clampBound(candidate, PET_WIDTH, stageW, margin);
}
