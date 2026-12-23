// The squiggly ink look, and the shapes that make up each numeral.
// Units: a full-size bar is 108 wide and 17 tall. Each numeral is drawn around (0, 0).

/** Keith's picks from the slider demo: uneven lines 2, squiggle 1. */
const UNEVEN = 2 * 0.17;
const SQUIGGLE = 1 * 0.13;

export const FRAMES = 5;
export const FRAME_MS = 140;

const INK = 2.8;
const TAU = Math.PI * 2;

type Point = [number, number];

type Prim = {
  kind: "round" | "shell";
  /** Picks the noise, so each stroke keeps its own bends as it moves. */
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  /** 0-1: how far the dot's inner ring is drawn. */
  pip?: number;
  /** 0-1: how far the bar's center line is drawn. */
  spine?: number;
};

// ---------------------------------------------------------------- noise

function hash(n: number): number {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function bend([x, y]: Point, seed: number, amp: number): Point {
  const a = hash(seed) * TAU;
  const b = hash(seed + 1) * TAU;
  const c = hash(seed + 2) * TAU;
  const d = hash(seed + 3) * TAU;
  return [
    amp * (Math.sin(y * 0.12 + a) + 0.7 * Math.sin((x + y) * 0.23 + b)),
    amp * (Math.sin(x * 0.11 + c) + 0.7 * Math.sin((x - y) * 0.21 + d)),
  ];
}

function trace(points: Point[], cx: number, cy: number, id: number, frame: number, closed: boolean): string {
  let out = "";
  points.forEach((p, i) => {
    const still = bend(p, id * 16, UNEVEN);
    const live = bend(p, id * 16 + (frame + 1) * 65536, SQUIGGLE);
    const x = (cx + p[0] + still[0] + live[0]).toFixed(2);
    const y = (cy + p[1] + still[1] + live[1]).toFixed(2);
    out += `${i ? "L" : "M"}${x} ${y}`;
  });
  return closed ? `${out}Z` : out;
}

// ---------------------------------------------------------------- outlines

export function roundRect(w: number, h: number, r: number): Point[] {
  const hw = w / 2;
  const hh = h / 2;
  r = Math.min(r, hw, hh);
  const corners = [
    [hw - r, -hh + r, -TAU / 4],
    [hw - r, hh - r, 0],
    [-hw + r, hh - r, TAU / 4],
    [-hw + r, -hh + r, TAU / 2],
  ];
  const out: Point[] = [];
  corners.forEach(([cx, cy, start], k) => {
    for (let i = 0; i <= 6; i++) {
      const t = start + (i / 6) * (TAU / 4);
      out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
    const from = out[out.length - 1];
    const [nx, ny, ns] = corners[(k + 1) % 4];
    const to: Point = [nx + r * Math.cos(ns), ny + r * Math.sin(ns)];
    const steps = Math.floor(Math.hypot(to[0] - from[0], to[1] - from[1]) / 7);
    for (let i = 1; i < steps; i++) {
      out.push([from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps]);
    }
  });
  return out;
}

function ellipse(a: number, b: number): Point[] {
  return Array.from({ length: 60 }, (_, i): Point => {
    const t = (i / 60) * TAU;
    return [a * Math.cos(t), b * Math.sin(t)];
  });
}

export type Drawing = { fill: string; line: string };

/** One ink stroke around a shape. The edges bend separately, so it goes thick and thin. */
function stroke(shape: (grow: number) => Point[], ink: number, p: Prim, id: number, frame: number): string {
  const outer = shape(ink / 2);
  const inner = shape(-ink / 2).reverse();
  return trace(outer, p.x, p.y, id, frame, true) + trace(inner, p.x, p.y, id + 1, frame, true);
}

function draw(prims: Prim[], seed: number, frame: number, pen = INK): Drawing {
  let fill = "";
  let line = "";
  for (const p of prims) {
    if (p.w < 3 || p.h < 3) continue;
    const id = seed * 256 + p.id * 8;
    const ink = Math.min(pen, p.w * 0.4, p.h * 0.4);
    if (p.kind === "shell") {
      fill += stroke((g) => ellipse(p.w / 2 + g, p.h / 2 + g), ink, p, id, frame);
      [-30, -12, 12, 30].forEach((at, i) => {
        const s = p.w / 108;
        const rib: Point[] = [];
        for (let k = 0; k <= 10; k++) {
          const t = k / 5 - 1;
          rib.push([s * (at + (at < 0 ? -1 : 1) * 7 * (1 - t * t)), (t * 11 * p.h) / 38]);
        }
        line += trace(rib, p.x, p.y, id + 2 + i, frame, false);
      });
      continue;
    }
    const radius = Math.min(p.w, p.h) / 2 > 8.6 ? Math.min(p.w, p.h) / 2 : 6;
    fill += stroke((g) => roundRect(p.w + 2 * g, p.h + 2 * g, radius + g), ink, p, id, frame);
    if (p.pip && p.pip > 0.3) {
      const r = 3.4 * p.pip;
      fill += stroke((g) => roundRect(2 * (r + g), 2 * (r + g), r + g), 1.5, p, id + 2, frame);
    }
    if (p.spine && p.spine > 0.1) {
      const half = 42 * p.spine;
      const mid = Array.from({ length: 13 }, (_, i): Point => [-half + (i / 12) * 2 * half, 0]);
      line += trace(mid, p.x, p.y, id + 4, frame, false);
    }
  }
  return { fill, line };
}

// ---------------------------------------------------------------- numerals

const DOT = 18;
const BAR_W = 108;
const BAR_H = 17;
const BAR_PITCH = 22;
const DOT_PITCH = 27;
const SHELL_ID = 20;

/** Tallest numeral (19). Stacks leave this much room for every digit so nothing jumps. */
export const DIGIT_H = 84;
export const DIGIT_W = BAR_W;

function slots(value: number) {
  const dots = value % 5;
  const bars = Math.floor(value / 5);
  const height = (dots ? DOT : 0) + (dots && bars ? 5 : 0) + (bars ? bars * BAR_PITCH - 5 : 0);
  const bottom = height / 2;
  return {
    dots,
    bars,
    height,
    dotY: -height / 2 + DOT / 2,
    dotX: (i: number, count = dots) => (i - (count - 1) / 2) * DOT_PITCH,
    /** Bars count from the bottom up. */
    barY: (i: number) => bottom - BAR_H / 2 - i * BAR_PITCH,
  };
}

const dot = (i: number, x: number, y: number, size = 1): Prim => ({
  kind: "round", id: i, x, y, w: DOT * size, h: DOT * size, pip: size >= 1 ? 1 : size,
});
const bar = (i: number, y: number, w = BAR_W, h = BAR_H): Prim => ({
  kind: "round", id: 10 + i, x: 0, y, w, h, spine: w / BAR_W,
});
const shell = (size = 1): Prim => ({ kind: "shell", id: SHELL_ID, x: 0, y: 0, w: 108 * size, h: 38 * size });

/** How tall one numeral is, for lining it up against something. */
export const numeralHeight = (value: number) => (value === 0 ? 38 : slots(value).height);

function rest(value: number): Prim[] {
  if (value === 0) return [shell()];
  const s = slots(value);
  return [
    ...Array.from({ length: s.dots }, (_, i) => dot(i, s.dotX(i), s.dotY)),
    ...Array.from({ length: s.bars }, (_, i) => bar(i, s.barY(i))),
  ];
}

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const pop = (t: number) => (t <= 0 ? 0 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Shapes partway through a change of value, t from 0 to 1.
 * Counting up by one acts out the arithmetic; any other change shrinks and regrows.
 * `carried` makes the new dot rise from the level below.
 */
function between(from: number, to: number, t: number, carried: boolean): Prim[] {
  const counting = to === from + 1 || (from === 19 && to === 0);

  if (!counting) {
    const size = t < 0.5 ? 1 - ease(t * 2) : pop((t - 0.5) * 2);
    return rest(t < 0.5 ? from : to).map((p) => ({
      ...p, x: p.x * size, y: p.y * size, w: p.w * size, h: p.h * size,
      pip: p.pip && size, spine: p.spine && clamp(size),
    }));
  }

  const a = slots(from);
  const rise = carried ? DIGIT_H * 0.7 : 0;

  if (from === 0) {
    const gone = 1 - ease(span(t, 0, 0.45));
    const come = span(t, 0.35, 1);
    return [...(gone > 0.05 ? [shell(gone)] : []), dot(0, 0, rise * (1 - ease(come)), pop(come))];
  }

  if (a.dots < 4) {
    // Room for one more dot: slide over and let it in.
    const b = slots(to);
    const move = ease(span(t, 0, 0.6));
    const come = span(t, 0.2, 1);
    const fromY = a.dots ? a.dotY : b.dotY;
    return [
      ...Array.from({ length: a.dots }, (_, i) =>
        dot(i, mix(a.dotX(i), b.dotX(i), move), mix(fromY, b.dotY, move))),
      dot(a.dots, b.dotX(a.dots), b.dotY + rise * (1 - ease(come)), pop(come)),
      ...Array.from({ length: a.bars }, (_, i) => bar(i, mix(a.barY(i), b.barY(i), move))),
    ];
  }

  // The fifth dot: all five squeeze together and become a bar.
  const full = from === 19;
  const gatherEnd = full ? 0.4 : 0.55;
  const oldBars = (move: number, target: (i: number) => number) =>
    Array.from({ length: a.bars }, (_, i) => bar(i, mix(a.barY(i), target(i), move)));

  if (t < gatherEnd) {
    const g = t / gatherEnd;
    const move = ease(g);
    const come = span(g, 0, 0.6);
    return [
      ...Array.from({ length: 4 }, (_, i) => dot(i, mix(a.dotX(i, 4), (i - 2) * 19, move), a.dotY)),
      dot(4, 2 * mix(DOT_PITCH, 19, move), a.dotY + rise * (1 - ease(come)), pop(come)),
      ...oldBars(0, a.barY),
    ];
  }

  if (!full) {
    const b = slots(to);
    const u = (t - gatherEnd) / (1 - gatherEnd);
    const move = ease(u);
    return [
      ...oldBars(move, b.barY),
      bar(a.bars, mix(a.dotY, b.barY(a.bars), move), mix(94, BAR_W, pop(u)), mix(DOT, BAR_H, move)),
    ];
  }

  // Twenty: four bars fold into the shell, and the caller adds a dot one level up.
  if (t < 0.72) {
    const move = ease(span(t, 0.46, 0.72));
    const width = mix(BAR_W, 60, move);
    return [
      ...Array.from({ length: 3 }, (_, i) => bar(i, mix(a.barY(i), 0, move), width)),
      bar(3, mix(a.dotY, 0, move), width),
    ];
  }
  return [shell(mix(0.5, 1, pop(span(t, 0.72, 1))))];
}

const cache = new Map<string, Drawing>();

export function drawDigit(value: number, seed: number, frame: number): Drawing {
  const key = `${value}/${seed}/${frame}`;
  let hit = cache.get(key);
  if (!hit) cache.set(key, (hit = draw(rest(value), seed, frame)));
  return hit;
}

export function drawChange(
  from: number, to: number, t: number, carried: boolean, seed: number, frame: number,
): Drawing {
  return draw(between(from, to, t, carried), seed, frame);
}

/** A plainer numeral with a heavier line, for drawing small. */
export function drawSmallDigit(value: number, seed: number, frame: number, pen: number): string {
  const key = `small ${value}/${seed}/${frame}/${pen}`;
  let hit = cache.get(key);
  if (!hit) {
    const plain = rest(value).map((p) => ({ ...p, pip: 0, spine: 0 }));
    cache.set(key, (hit = draw(plain, seed, frame, pen)));
  }
  return hit.fill;
}

/** A pen line through the given points. */
export function inkLine(points: [number, number][], seed: number, frame: number, closed: boolean): string {
  return trace(points, 0, 0, seed, frame, closed);
}

/** Adds the squiggle to a finished drawing. Its lines are already uneven, so only the wobble is needed. */
export function wobble(path: string, seed: number, frame: number): string {
  return path.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, px, py) => {
    const x = Number(px);
    const y = Number(py);
    const [dx, dy] = bend([x, y], seed * 16 + (frame + 1) * 65536, SQUIGGLE);
    return `${(x + dx).toFixed(2)} ${(y + dy).toFixed(2)}`;
  });
}
