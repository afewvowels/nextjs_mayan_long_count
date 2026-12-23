// Traces black ink in a grayscale scan into smooth outlines.
// Returns { w, h, path }, scaled to be HEIGHT tall.
const HEIGHT = 120;
const UP = 3; // enlarge before tracing, so edges come out smooth
const INK = 140; // darker than this counts as ink
const SPECK = 5; // smallest mark to keep, in square pixels of the scan
const DETAIL = 0.2; // how closely to follow the edge, in output units

function enlarge(page, [x0, y0, x1, y1]) {
  const w = (x1 - x0) * UP + 2;
  const h = (y1 - y0) * UP + 2;
  let out = new Float32Array(w * h).fill(255);
  const at = (x, y) => page.data[Math.min(page.h - 1, y) * page.w + Math.min(page.w - 1, x)];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const sx = x0 + (x - 1) / UP, sy = y0 + (y - 1) / UP;
      const ix = Math.floor(sx), iy = Math.floor(sy), fx = sx - ix, fy = sy - iy;
      out[y * w + x] =
        (at(ix, iy) * (1 - fx) + at(ix + 1, iy) * fx) * (1 - fy) +
        (at(ix, iy + 1) * (1 - fx) + at(ix + 1, iy + 1) * fx) * fy;
    }
  }
  for (const step of [1, w, 1, w]) {
    const next = out.slice();
    for (let i = w + 1; i < out.length - w - 1; i++) next[i] = (out[i - step] + 2 * out[i] + out[i + step]) / 4;
    out = next;
  }
  for (let x = 0; x < w; x++) out[x] = out[(h - 1) * w + x] = 255;
  for (let y = 0; y < h; y++) out[y * w] = out[y * w + w - 1] = 255;
  return { data: out, w, h };
}

/** Marching squares: closed outlines with the ink always on the same side. */
function outlines({ data, w, h }) {
  const next = new Map();
  const cut = (a, b) => (INK - a) / (b - a);
  for (let y = 0; y < h - 1; y++) {
    for (let x = 0; x < w - 1; x++) {
      const i = y * w + x;
      const a = data[i], b = data[i + 1], c = data[i + w + 1], d = data[i + w];
      const kind = (a < INK ? 8 : 0) | (b < INK ? 4 : 0) | (c < INK ? 2 : 0) | (d < INK ? 1 : 0);
      if (kind === 0 || kind === 15) continue;
      const top = [2 * i, x + cut(a, b), y];
      const right = [2 * (i + 1) + 1, x + 1, y + cut(b, c)];
      const bottom = [2 * (i + w), x + cut(d, c), y + 1];
      const left = [2 * i + 1, x, y + cut(a, d)];
      const link = (from, to) => next.set(from[0], { p: [from[1], from[2]], to: to[0] });
      if (kind === 1) link(left, bottom);
      else if (kind === 2) link(bottom, right);
      else if (kind === 3) link(left, right);
      else if (kind === 4) link(right, top);
      else if (kind === 5) { link(left, top); link(right, bottom); }
      else if (kind === 6) link(bottom, top);
      else if (kind === 7) link(left, top);
      else if (kind === 8) link(top, left);
      else if (kind === 9) link(top, bottom);
      else if (kind === 10) { link(top, right); link(bottom, left); }
      else if (kind === 11) link(top, right);
      else if (kind === 12) link(right, left);
      else if (kind === 13) link(right, bottom);
      else link(bottom, left);
    }
  }
  const loops = [];
  while (next.size) {
    const loop = [];
    let key = next.keys().next().value;
    while (next.has(key)) {
      const { p, to } = next.get(key);
      next.delete(key);
      loop.push(p);
      key = to;
    }
    loops.push(loop);
  }
  return loops;
}

const area = (loop) => loop.reduce((sum, [x, y], i) => {
  const [nx, ny] = loop[(i + 1) % loop.length];
  return sum + (x * ny - nx * y) / 2;
}, 0);

function simplify(points, tolerance) {
  const keep = new Uint8Array(points.length);
  const last = points.length - 1;
  keep[0] = keep[last] = 1;
  const jobs = [[0, last]];
  while (jobs.length) {
    const [a, b] = jobs.pop();
    const [ax, ay] = points[a], [bx, by] = points[b];
    const length = Math.hypot(bx - ax, by - ay);
    let far = 0, at = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = points[i];
      const off = length < 1e-6
        ? Math.hypot(px - ax, py - ay)
        : Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / length;
      if (off > far) [far, at] = [off, i];
    }
    if (far > tolerance) {
      keep[at] = 1;
      jobs.push([a, at], [at, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

/** page is { data: one gray byte per pixel, w, h }. box is [left, top, right, bottom] in pixels. */
export function traceInk(page, box) {
  const loops = outlines(enlarge(page, box)).filter((l) => Math.abs(area(l)) > SPECK * UP * UP);
  const xs = loops.flatMap((l) => l.map((p) => p[0]));
  const ys = loops.flatMap((l) => l.map((p) => p[1]));
  const min = (v) => v.reduce((a, b) => Math.min(a, b));
  const max = (v) => v.reduce((a, b) => Math.max(a, b));
  const left = min(xs), top = min(ys);
  const scale = HEIGHT / (max(ys) - top);
  const text = ([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`;
  const middle = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let path = "";
  for (const loop of loops) {
    const scaled = loop.map(([x, y]) => [(x - left) * scale, (y - top) * scale]);
    const p = simplify([...scaled, scaled[0]], DETAIL).slice(0, -1);
    if (p.length < 3) continue;
    // Curves run from midpoint to midpoint, bending toward each corner.
    path += `M${text(middle(p[p.length - 1], p[0]))}`;
    p.forEach((q, i) => (path += `Q${text(q)} ${text(middle(q, p[(i + 1) % p.length]))}`));
    path += "Z";
  }
  return { w: +((max(xs) - left) * scale).toFixed(1), h: HEIGHT, path };
}
