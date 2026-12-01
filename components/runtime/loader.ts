/**
 * App-parity botanical preloader (`TaroPreloader` / `PreloaderBranchRingPainter`
 * from `/lib/design_system/components/taro_preloader.dart`).
 *
 * Renders the 212×212 concentric stage with the glowing oak medallion
 * (`.site-loader-sprite`, 104×104) and a Retina HTML5 canvas drawing:
 *   1. Subtle circular track (`radius: 70px`, `rgba(255,255,255,0.15)`)
 *   2. Theme-reactive blurred aura (`#A78BFA` Twilight, `#F59E0B` Moonlit Night)
 *   3. Organic 72-step undulating tapered stem (`#EDEAF5`, 3.2px → 1.6px)
 *   4. Glowing growing tip while extending
 *   5. 10 alternating blooming botanical leaves with twigs & pale midrib veins
 *
 * Preserves the exact `LoaderHandle` runtime contract (`glLoad`,
 * `onIslandLoaded`, `completed`, `is-visible` / `is-hidden`, curtain bypass).
 */

export type LoaderHandle = {
  /** Resolves when the preloader ring reaches 100% and begins fading out. */
  completed: Promise<void>;
  destroy(): void;
};

const CANVAS_SIZE = 212;
const RING_RADIUS = 70;
const STEM_END_PROGRESS = 0.86;
const CREEP_CEILING = 0.78;
const CREEP_MS = 1450;
const MIN_FINISH_MS = 420;
const MAX_FINISH_MS = 900;
const HIDE_MS = 480;
const NAV_MIN_WAIT_MS = 320;

const LEAF_NODES: ReadonlyArray<readonly [number, number]> = [
  [0.08, -1.0],
  [0.17, 1.0],
  [0.27, -1.0],
  [0.36, 1.0],
  [0.46, -1.0],
  [0.55, 1.0],
  [0.65, -1.0],
  [0.74, 1.0],
  [0.84, -1.0],
  [0.93, 1.0],
];

type Vec2 = { x: number; y: number };
type StemSample = { x: number; y: number; dist: number };

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function easeOutCubic(t: number): number {
  const f = 1 - clamp(t, 0, 1);
  return 1 - f * f * f;
}

function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;
}

function easeOutQuad(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - (1 - x) * (1 - x);
}

/** Precomputes the 72-step organic undulating circle with cumulative arc lengths. */
function buildStemPolyline(): { points: StemSample[]; totalLength: number } {
  const steps = 72;
  const cx = CANVAS_SIZE / 2;
  const cy = CANVAS_SIZE / 2;
  const points: StemSample[] = [];
  let totalLength = 0;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = -Math.PI / 2 + t * 2 * Math.PI;
    const envelope = Math.sin(t * Math.PI);
    const wobble =
      (Math.sin(t * 8 * Math.PI) * 1.5 + Math.cos(t * 14 * Math.PI) * 0.7) *
      envelope;
    const r = RING_RADIUS + wobble;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i > 0) {
      const prev = points[i - 1];
      totalLength += Math.hypot(x - prev.x, y - prev.y);
    }
    points.push({ x, y, dist: totalLength });
  }
  return { points, totalLength };
}

const STEM = buildStemPolyline();

function sampleStem(distance: number): { pos: Vec2; tangent: Vec2 } {
  const d = clamp(distance, 0, STEM.totalLength);
  const pts = STEM.points;
  let lo = 0;
  let hi = pts.length - 2;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (pts[mid + 1].dist < d) lo = mid + 1;
    else hi = mid;
  }
  const a = pts[lo];
  const b = pts[lo + 1];
  const segLen = Math.max(1e-6, b.dist - a.dist);
  const frac = clamp((d - a.dist) / segLen, 0, 1);
  const dx = (b.x - a.x) / segLen;
  const dy = (b.y - a.y) / segLen;
  return {
    pos: { x: a.x + (b.x - a.x) * frac, y: a.y + (b.y - a.y) * frac },
    tangent: { x: dx, y: dy },
  };
}

function traceSubPath(
  ctx: CanvasRenderingContext2D,
  startDist: number,
  endDist: number,
): void {
  const s = clamp(startDist, 0, STEM.totalLength);
  const e = clamp(endDist, 0, STEM.totalLength);
  if (e <= s) return;
  const start = sampleStem(s).pos;
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  for (let i = 1; i < STEM.points.length; i++) {
    const pt = STEM.points[i];
    if (pt.dist <= s) continue;
    if (pt.dist >= e) break;
    ctx.lineTo(pt.x, pt.y);
  }
  const end = sampleStem(e).pos;
  ctx.lineTo(end.x, end.y);
}

function getAuraRgb(): string {
  const mode = document.documentElement.dataset.sanctuary;
  // Moonlit Night → lanternAmber (#F59E0B), Twilight → lavender (#A78BFA)
  return mode === "moonlit" ? "245, 158, 11" : "167, 139, 250";
}

function drawBranchRing(ctx: CanvasRenderingContext2D, progress: number): void {
  const cx = CANVAS_SIZE / 2;
  const cy = CANVAS_SIZE / 2;
  ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // 1. Subtle base track circle.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, RING_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  const p = clamp(progress, 0, 1);
  if (p <= 0) return;

  const stemFraction = easeInOutSine(clamp(p / STEM_END_PROGRESS, 0, 1));
  const grownLen = STEM.totalLength * stemFraction;
  if (grownLen <= 0) return;

  const auraRgb = getAuraRgb();

  // 2. Soft theme-reactive glowing aura underneath the grown stem.
  ctx.save();
  traceSubPath(ctx, 0, grownLen);
  ctx.strokeStyle = `rgba(${auraRgb}, 0.34)`;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = `rgba(${auraRgb}, 0.55)`;
  ctx.shadowBlur = 8;
  ctx.stroke();
  ctx.restore();

  // 3. Tapered organic stem (18 slices: thicker at origin, delicate at tip).
  const slices = 18;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let i = 0; i < slices; i++) {
    const t0 = i / slices;
    const t1 = (i + 1) / slices;
    traceSubPath(ctx, grownLen * t0, grownLen * t1);
    ctx.strokeStyle = `rgba(237, 234, 245, ${(0.92 - 0.1 * t0).toFixed(3)})`;
    ctx.lineWidth = 3.2 - 1.6 * t0;
    ctx.stroke();
  }
  ctx.restore();

  // 4. Living glowing tip while the stem extends.
  if (stemFraction > 0.01 && stemFraction < 0.99) {
    const tip = sampleStem(grownLen).pos;
    const tipAlpha = clamp(
      Math.min(stemFraction / 0.08, (1 - stemFraction) / 0.1),
      0,
      1,
    );
    ctx.save();
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 4.8, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(237, 234, 245, ${(0.38 * tipAlpha).toFixed(3)})`;
    ctx.shadowColor = "rgba(237, 234, 245, 0.7)";
    ctx.shadowBlur = 6;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 2.1, 0, Math.PI * 2);
    ctx.shadowBlur = 0;
    ctx.fillStyle = `rgba(247, 246, 251, ${(0.95 * tipAlpha).toFixed(3)})`;
    ctx.fill();
    ctx.restore();
  }

  // 5. Twigs and 10 alternating blooming leaves with pale central midrib vein.
  for (const [position, side] of LEAF_NODES) {
    const reach = (Math.acos(1 - 2 * position) / Math.PI) * STEM_END_PROGRESS;
    const age = clamp((p - reach) / 0.26, 0, 1);
    if (age <= 0) continue;

    const joint = sampleStem(STEM.totalLength * position);
    const fx = joint.tangent.x;
    const fy = joint.tangent.y;
    const ox = -fy * side;
    const oy = fx * side;
    const unit = side < 0 ? 13.5 : 10.0;

    const sprout = easeOutQuad(clamp(age / 0.36, 0, 1));
    const rx = joint.pos.x + (fx * 0.22 + ox * 0.4) * unit * sprout;
    const ry = joint.pos.y + (fy * 0.22 + oy * 0.4) * unit * sprout;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(joint.pos.x, joint.pos.y);
    ctx.lineTo(rx, ry);
    ctx.strokeStyle = "rgba(237, 234, 245, 0.82)";
    ctx.lineWidth = 1.35;
    ctx.lineCap = "round";
    ctx.stroke();

    const bloom = easeOutCubic(clamp((age - 0.18) / 0.82, 0, 1));
    if (bloom > 0) {
      const ax = (fx * 0.62 + ox * 0.78) * unit * bloom;
      const ay = (fy * 0.62 + oy * 0.78) * unit * bloom;
      const wx = -ay * (0.4 * bloom);
      const wy = ax * (0.4 * bloom);

      const tx = rx + ax;
      const ty = ry + ay;
      const ux = rx + ax * 0.52 + wx;
      const uy = ry + ay * 0.52 + wy;
      const lx = rx + ax * 0.38 - wx;
      const ly = ry + ay * 0.38 - wy;

      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(ux, uy, tx, ty);
      ctx.quadraticCurveTo(lx, ly, rx, ry);
      ctx.closePath();
      ctx.fillStyle = "rgba(237, 234, 245, 0.94)";
      ctx.fill();

      // Pale midrib vein along the unfurling leaf.
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + ax * 0.72, ry + ay * 0.72);
      ctx.strokeStyle = `rgba(244, 242, 249, ${(0.48 * bloom).toFixed(3)})`;
      ctx.lineWidth = 0.8;
      ctx.lineCap = "round";
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function initLoader(options: {
  /** Island asset load (`GL.load()`); instant when the scene is disabled. */
  glLoad: Promise<void>;
  /** Legacy `Island.loaded()` — retina SSAA config, runs at 100%. */
  onIslandLoaded: () => void;
  /**
   * Show the botanical preloader (`is-visible`) — direct page opens.
   * A curtain-transition enter keeps the preloader hidden under the curtain.
   */
  show?: boolean;
}): LoaderHandle {
  const root = document.querySelector<HTMLElement>(".site-loader");
  const canvas =
    root?.querySelector<HTMLCanvasElement>(".site-loader-canvas") ?? null;

  let ctx: CanvasRenderingContext2D | null = null;
  if (canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(CANVAS_SIZE * dpr);
    canvas.height = Math.round(CANVAS_SIZE * dpr);
    ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  let destroyed = false;
  let rafId = 0;
  let progress = 0;
  const timers: number[] = [];

  const render = (p: number) => {
    progress = p;
    if (ctx) drawBranchRing(ctx, p);
  };

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      timers.push(window.setTimeout(resolve, ms));
    });

  const animateTo = (
    target: number,
    durationMs: number,
    easing: (t: number) => number,
  ): Promise<void> => {
    if (destroyed) return Promise.resolve();
    const from = progress;
    if (durationMs <= 0 || Math.abs(target - from) < 0.0005) {
      render(target);
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      const start = performance.now();
      const step = (now: number) => {
        if (destroyed) {
          resolve();
          return;
        }
        const t = clamp((now - start) / durationMs, 0, 1);
        render(from + (target - from) * easing(t));
        if (t < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          rafId = 0;
          resolve();
        }
      };
      rafId = window.requestAnimationFrame(step);
    });
  };

  const completed = (async () => {
    // Curtain-transition entry: ring stays hidden under the page curtain.
    if (options.show === false) {
      await Promise.all([options.glLoad, wait(NAV_MIN_WAIT_MS)]);
      if (destroyed) return;
      options.onIslandLoaded();
      root?.classList.add("is-hidden");
      root?.classList.remove("is-visible");
      return;
    }

    root?.classList.add("is-visible");

    if (reducedMotion) {
      render(1);
      await Promise.all([options.glLoad, wait(250)]);
      if (destroyed) return;
      options.onIslandLoaded();
      root?.classList.add("is-hidden");
      root?.classList.remove("is-visible");
      return;
    }

    // Start creeping the organic branch smoothly up to 0.78 while assets load.
    let glDone = false;
    const glPromise = options.glLoad.finally(() => {
      glDone = true;
    });

    const creepStart = performance.now();
    await new Promise<void>((resolve) => {
      const tick = (now: number) => {
        if (destroyed) {
          resolve();
          return;
        }
        const elapsed = now - creepStart;
        const t = clamp(elapsed / CREEP_MS, 0, 1);
        render(CREEP_CEILING * easeOutCubic(t));

        // Let the botanical stem visibly blossom for at least 550ms before
        // accelerating to completion once glLoad resolves.
        if (glDone && elapsed >= 550) {
          rafId = 0;
          resolve();
          return;
        }
        if (t < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          rafId = 0;
          resolve();
        }
      };
      rafId = window.requestAnimationFrame(tick);
    });

    if (!glDone) {
      await glPromise;
    }
    if (destroyed) return;

    options.onIslandLoaded();

    const remaining = clamp(1 - progress, 0, 1);
    const finishMs = Math.round(
      MIN_FINISH_MS + (MAX_FINISH_MS - MIN_FINISH_MS) * remaining,
    );
    await animateTo(1, finishMs, easeInOutCubic);
    if (destroyed) return;

    root?.classList.add("is-hidden");
    root?.classList.remove("is-visible");
    timers.push(
      window.setTimeout(() => {
        /* fade-out window elapses */
      }, HIDE_MS),
    );
  })();

  return {
    completed,
    destroy() {
      destroyed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
      for (const t of timers) window.clearTimeout(t);
      timers.length = 0;
    },
  };
}
