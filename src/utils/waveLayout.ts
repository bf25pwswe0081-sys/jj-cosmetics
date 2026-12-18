export interface WavePoint {
  x: number;
  y: number;
  z: number;
}

export interface SineWaveOptions {
  count: number;
  progress: number;
  centerX?: number;
  baseY?: number;
  baseZ?: number;
  /** Horizontal sine amplitude */
  amplitude?: number;
  /** Phase offset between consecutive items */
  phase?: number;
  /** Horizontal spacing step between items */
  spacingX?: number;
  /** Vertical spacing step between items */
  spacingY?: number;
  /** Minimum guaranteed gap in X (world units, >= 1.2x product width) */
  minGapX?: number;
  /** Minimum guaranteed gap in Y (world units) */
  minGapY?: number;
}

/**
 * Resolves any potential 2D bounding-box overlap between items by nudging
 * colliding pairs apart so they maintain at least (minGapX, minGapY).
 */
export function resolveWaveCollisions(
  points: WavePoint[],
  minGapX: number,
  minGapY: number
): WavePoint[] {
  const out = points.map((p) => ({ ...p }));
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const dx = out[j].x - out[i].x;
        const dy = out[j].y - out[i].y;
        if (Math.abs(dx) < minGapX && Math.abs(dy) < minGapY) {
          const overlapX = minGapX - Math.abs(dx);
          const overlapY = minGapY - Math.abs(dy);
          if (overlapX <= overlapY) {
            const pushX = overlapX * 0.52 * (dx >= 0 ? 1 : -1);
            out[i].x -= pushX;
            out[j].x += pushX;
          } else {
            const pushY = overlapY * 0.52 * (dy >= 0 ? 1 : -1);
            out[i].y -= pushY;
            out[j].y += pushY;
          }
        }
      }
    }
  }
  return out;
}

/**
 * Distributes N makeup items evenly along a smooth sine-wave path with
 * distinct z-layers and collision-free minimum spacing.
 */
export function computeSineWavePositions({
  count,
  progress,
  centerX = 0,
  baseY = 0,
  baseZ = 0.2,
  amplitude = 0.55,
  phase = 1.15,
  spacingX = 1.35,
  spacingY = 0.28,
  minGapX = 0.95,
  minGapY = 0.65,
}: SineWaveOptions): WavePoint[] {
  const mid = (count - 1) / 2;
  const raw: WavePoint[] = Array.from({ length: count }, (_, i) => {
    const offset = i - mid;
    return {
      x: centerX + offset * spacingX + amplitude * Math.sin(progress + i * phase) * 0.35,
      y: baseY + offset * spacingY + amplitude * Math.sin(progress + i * phase) * 0.55,
      z: baseZ + i * 0.14,
    };
  });

  return resolveWaveCollisions(raw, minGapX, minGapY);
}
