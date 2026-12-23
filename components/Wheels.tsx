"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { drawSmallDigit, inkLine, numeralHeight, roundRect } from "@/lib/ink";
import { CORRELATION } from "@/lib/mayan";
import { currentFrame, onSquiggle } from "@/lib/squiggle";
import { loadGlyph, useGlyph, type Drawing } from "./Glyph";

// Three gears, read along a line from left to right where they touch:
// a wheel of 13 numbers inside a ring of 20 day signs, which meshes with the 365-day year.
// The year wheel is drawn to scale, so only its edge fits.
const W = 660;
const H = 526;
const CY = H / 2;
const RING = 250;
const RING_X = 263;
const RING_INNER = 165;
const NUMBERS = (RING_INNER * 13) / 20;
const NUMBERS_X = RING_X + RING_INNER - NUMBERS;
const YEAR = (RING * 365) / 20;
const YEAR_X = RING_X + RING + YEAR;
const PITCH = (2 * Math.PI * RING) / 20;
const EACH = { number: 360 / 13, sign: 18, year: 360 / 365 };

const mod = (n: number, m: number) => ((n % m) + m) % m;

// ---------------------------------------------------------------- gear edges

/** Height of the edge at u, measured in teeth from the middle of one. */
function tooth(u: number, tip: number, root: number) {
  const t = Math.min(1, Math.max(0, (Math.abs(u) - 0.19) / 0.11));
  return tip + (root - tip) * t * t * (3 - 2 * t);
}

function gear(radius: number, teeth: number, shift: number, size: number, inward = false): [number, number][] {
  const steps = 50;
  return Array.from({ length: teeth * steps }, (_, i) => {
    const u = i / steps;
    const angle = ((u + shift) / teeth) * Math.PI * 2;
    const h = tooth(((u + 0.5) % 1) - 0.5, size, -size - 1.5);
    const r = radius + (inward ? -h : h);
    return [r * Math.cos(angle), r * Math.sin(angle)];
  });
}

const EDGES = {
  numbers: gear(NUMBERS, 13, 0, 5),
  inner: gear(RING_INNER, 20, 0.5, 5, true),
  outer: gear(RING, 20, 0.5, 6),
  hub: gear(16, 3, 0, -0.75),
};
const YEAR_EDGE = Array.from({ length: 51 }, (_, i): [number, number] => {
  const u = i / 50 - 0.5;
  return [-tooth(u, 6, -7.5), u * PITCH];
});

/** A path that squiggles along with everything else. */
function InkPath({ draw, className, transform }: { draw: (frame: number) => string; className: string; transform?: string }) {
  const ref = useRef<SVGPathElement>(null);
  const [first] = useState(() => draw(0));
  useEffect(() => {
    const show = (frame: number) => ref.current?.setAttribute("d", draw(frame));
    show(currentFrame());
    return onSquiggle(show);
  }, [draw]);
  return <path ref={ref} d={first} className={className} transform={transform} suppressHydrationWarning />;
}

const edges = new Map<string, string>();
function Edge({ name, seed }: { name: keyof typeof EDGES; seed: number }) {
  const draw = useCallback((frame: number) => {
    const key = `${name}${frame}`;
    let d = edges.get(key);
    if (!d) edges.set(key, (d = inkLine(EDGES[name], seed, frame, true)));
    return d;
  }, [name, seed]);
  return <InkPath draw={draw} className="edge" />;
}

function SmallDigit({ value, seed, pen, transform }: { value: number; seed: number; pen: number; transform: string }) {
  const draw = useCallback((frame: number) => drawSmallDigit(value, seed, frame, pen), [value, seed, pen]);
  return <InkPath draw={draw} className="ink-fill" transform={transform} />;
}

// ---------------------------------------------------------------- what's on the wheels

const SIGN_H = 57;
const NUMBER_SCALE = 0.34;

function DaySigns({ signs }: { signs: (Drawing | null)[] }) {
  return signs.map((sign, i) => {
    if (!sign) return null;
    const scale = Math.min(SIGN_H / sign.h, 64 / sign.w);
    return (
      <path
        key={i} className="ink-fill" d={sign.path}
        transform={`rotate(${i * EACH.sign}) translate(${(RING + RING_INNER) / 2 - (sign.w * scale) / 2} ${(-sign.h * scale) / 2}) scale(${scale})`}
      />
    );
  });
}

function YearDay({ index }: { index: number }) {
  const month = useGlyph(`month-${Math.floor(index / 20)}`);
  const value = index % 20;
  const wide = numeralHeight(value) * 0.5;
  return (
    <g transform={`rotate(${-index * EACH.year}) translate(${-YEAR} 0)`}>
      <path className="edge" d={`M${YEAR_EDGE.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}`} />
      <SmallDigit value={value} seed={120 + (index % 7)} pen={3.4} transform={`translate(${15 + wide / 2} 0) rotate(-90) scale(0.5)`} />
      {month && (
        <path
          className="ink-fill" d={month.path}
          transform={`translate(${20 + wide} ${-SIGN_H / 2}) scale(${SIGN_H / month.h})`}
        />
      )}
    </g>
  );
}

const WINDOW_MARGIN = 22;
const WINDOW_H = 72;
// Paper-colored glow that fades out whatever is just outside the outline.
const GLOW = 26; // how far it stays solid
const GLOW_BLUR = 12; // how softly it ends

/** The outline around the day being read, with the same margin at both ends whatever the signs' widths. */
function ReadingWindow({ days }: { days: number }) {
  const number = mod(days + 3, 13) + 1;
  const index = mod(days + 348, 365);
  const month = useGlyph(`month-${Math.floor(index / 20)}`);
  const signWidth = month ? (month.w * SIGN_H) / month.h : 45;
  const left = NUMBERS_X + NUMBERS - 13 - numeralHeight(number) * NUMBER_SCALE - WINDOW_MARGIN;
  const right = RING_X + RING + 20 + numeralHeight(index % 20) * 0.5 + signWidth + WINDOW_MARGIN;
  const width = right - left;
  const draw = useCallback((frame: number) => inkLine(roundRect(width, WINDOW_H, 7), 305, frame, true), [width]);
  const top = CY - WINDOW_H / 2;
  return (
    <>
      <defs>
        <filter id="glow-blur" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <feGaussianBlur stdDeviation={GLOW_BLUR} />
        </filter>
        <clipPath id="glow-outside">
          <path clipRule="evenodd" d={`M0 0H${W}V${H}H0ZM${left} ${top}H${right}V${top + WINDOW_H}H${left}Z`} />
        </clipPath>
      </defs>
      <g clipPath="url(#glow-outside)">
        <rect
          className="glow" filter="url(#glow-blur)" rx={GLOW}
          x={left - GLOW} y={top - GLOW} width={width + GLOW * 2} height={WINDOW_H + GLOW * 2}
        />
      </g>
      <InkPath draw={draw} className="outline" transform={`translate(${(left + right) / 2} ${CY})`} />
    </>
  );
}

// ---------------------------------------------------------------- motion

type Part = "ring" | "year" | "middle";

/** Turns a spot on the screen into the drawing's own units. */
function where(svg: SVGSVGElement, spot: { clientX: number; clientY: number }) {
  const box = svg.getBoundingClientRect();
  const x = ((spot.clientX - box.left) / box.width) * W;
  const y = ((spot.clientY - box.top) / box.height) * H;
  return { x, y, angle: (Math.atan2(y - CY, x - RING_X) * 180) / Math.PI };
}

/** Which part of the machine is there. The ring reaches in a little, to be easy to grab. */
function partAt({ x, y }: { x: number; y: number }): Part {
  if (x > RING_X + RING - 4) return "year";
  return Math.hypot(x - RING_X, y - CY) > RING_INNER - 20 ? "ring" : "middle";
}

type Props = {
  /** Julian Day Number to show. */
  day: number;
  first: number;
  last: number;
  onTurn: (day: number) => void;
  onBusy: (busy: boolean) => void;
};

const NEAR = 24; // turn the whole way for this many days or fewer
const RUN_UP = 10; // otherwise spin up, skip ahead while the signs are faded, and spin down
const RUN_DOWN = 14;
const PLAY_SPEED = 3; // days a second

export function Wheels({ day, first, last, onTurn, onBusy }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const numbers = useRef<SVGGElement>(null);
  const ring = useRef<SVGGElement>(null);
  const year = useRef<SVGGElement>(null);
  const faded = useRef<(SVGGElement | null)[]>([]);
  const reading = useRef<SVGGElement>(null);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const at = useRef(day);
  const goal = useRef(day);
  const raf = useRef(0);
  const drag = useRef<{ angle: number; x: number; y: number; part: Part } | null>(null);
  const [middle, setMiddle] = useState(day);
  const [playing, setPlaying] = useState(false);
  const [signs, setSigns] = useState<(Drawing | null)[]>([]);

  const place = useCallback((position: number, speed = 0) => {
    at.current = position;
    const days = position - CORRELATION;
    numbers.current?.setAttribute("transform", `rotate(${-mod(days + 3, 13) * EACH.number})`);
    ring.current?.setAttribute("transform", `rotate(${-mod(days + 19, 20) * EACH.sign})`);
    year.current?.setAttribute("transform", `rotate(${mod(days + 348, 365) * EACH.year})`);
    const opacity = String(Math.min(1, Math.max(0.08, 1.25 - Math.abs(speed) / 20)));
    faded.current.forEach((g) => g?.setAttribute("opacity", opacity));
    setMiddle(Math.round(position));

    // Hide the outline while anything turns, and bring it back once the wheels are still.
    if (reading.current) reading.current.style.opacity = "0";
    clearTimeout(rest.current);
    rest.current = setTimeout(() => {
      if (reading.current && !drag.current) reading.current.style.opacity = "1";
    }, 150);
  }, []);

  // The day signs are the heaviest thing on the page, so wait until they're nearly in view.
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      Promise.all(Array.from({ length: 20 }, (_, i) => loadGlyph(`day-${i}`))).then(setSigns);
    }, { rootMargin: "800px" });
    if (svg.current) watcher.observe(svg.current);
    return () => watcher.disconnect();
  }, []);

  // A date typed in, or a step button: spin to it.
  useEffect(() => {
    if (goal.current === day) return;
    goal.current = day;
    cancelAnimationFrame(raf.current);
    setPlaying(false);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return place(day);

    const from = at.current;
    const way = Math.sign(day - from);
    const far = Math.abs(day - from) > NEAR;
    const near = 450 + Math.abs(day - from) * 70;
    const start = performance.now();
    let before = from;
    let beforeTime = start;
    const step = (now: number) => {
      const ms = Math.max(0, now - start);
      let next: number;
      if (!far) {
        const t = Math.min(1, ms / near);
        next = from + (day - from) * t * t * (3 - 2 * t);
      } else if (ms < 800) {
        next = Math.round(from) + way * RUN_UP * (ms / 800) ** 2;
      } else {
        const t = Math.min(1, (ms - 800) / 1700);
        next = day - way * RUN_DOWN * (1 - t) ** 3;
      }
      const moved = Math.abs(next - before);
      const speed = moved > 2 ? 25 : (moved / Math.max(1, now - beforeTime)) * 1000;
      before = next;
      beforeTime = now;
      if (ms >= (far ? 2500 : near)) return place(day);
      place(next, speed);
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [day, place]);

  useEffect(() => () => {
    cancelAnimationFrame(raf.current);
    clearTimeout(rest.current);
  }, []);

  /** Moves by hand or by the play button, and reports each new day on the way. */
  const moveTo = useCallback((position: number, speed = 0) => {
    const next = Math.min(last, Math.max(first, position));
    place(next, speed);
    const whole = Math.round(next);
    if (whole !== goal.current) {
      goal.current = whole;
      onTurn(whole);
    }
    return next === position;
  }, [first, last, onTurn, place]);

  const settle = useCallback(() => {
    const from = at.current;
    const start = performance.now();
    cancelAnimationFrame(raf.current);
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / 220);
      place(from + (goal.current - from) * t * (2 - t));
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [place]);

  const move = useRef(moveTo);
  move.current = moveTo;
  useEffect(() => {
    onBusy(playing);
    if (!playing) return;
    cancelAnimationFrame(raf.current);
    let last = performance.now();
    const step = (now: number) => {
      const passed = Math.min(100, Math.max(0, now - last));
      last = now;
      if (!move.current(at.current + (passed / 1000) * PLAY_SPEED)) return setPlaying(false);
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf.current);
      settle();
    };
  }, [playing, onBusy, settle]);

  // On a touch screen, dragging the ring or the year strip turns them and must not scroll the page too.
  // The middle still scrolls, so nobody gets stuck. React can't cancel a touch, hence the listener.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const start = (e: TouchEvent) => {
      if (e.touches.length === 1 && partAt(where(el, e.touches[0])) !== "middle") e.preventDefault();
    };
    el.addEventListener("touchstart", start, { passive: false });
    return () => el.removeEventListener("touchstart", start);
  }, []);

  const days = middle - CORRELATION;
  const [start] = useState(day - CORRELATION);
  return (
    <>
      <svg
        ref={svg} className="wheels" viewBox={`0 0 ${W} ${H}`} role="img"
        aria-label="Calendar wheels. Use the buttons below or the date field to turn them."
        onPointerDown={(e) => {
          const p = where(e.currentTarget, e);
          cancelAnimationFrame(raf.current);
          setPlaying(false);
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { angle: p.angle, x: p.x, y: p.y, part: partAt(p) };
          onBusy(true);
        }}
        onPointerMove={(e) => {
          const held = drag.current;
          if (!held) return;
          const p = where(e.currentTarget, e);
          // In the middle, up and down scrolls the page on a touch screen, so a swipe sideways turns the wheels.
          const turned = held.part === "year" ? (p.y - held.y) / PITCH
            : held.part === "middle" && e.pointerType === "touch" ? (p.x - held.x) / PITCH
            : (mod(p.angle - held.angle + 180, 360) - 180) / EACH.sign;
          held.angle = p.angle;
          held.x = p.x;
          held.y = p.y;
          moveTo(at.current - turned);
        }}
        onLostPointerCapture={() => {
          if (!drag.current) return;
          drag.current = null;
          onBusy(false);
          settle();
        }}
      >
        <defs>
          <linearGradient id="year-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" />
            <stop offset="0.2" stopColor="#fff" />
            <stop offset="0.8" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </linearGradient>
          <mask id="year-mask" maskUnits="userSpaceOnUse" x={RING_X} y="0" width={W} height={H}>
            <rect x={RING_X} y="0" width={W} height={H} fill="url(#year-fade)" />
          </mask>
        </defs>
        <g transform={`translate(${NUMBERS_X} ${CY})`}>
          <g ref={numbers} transform={`rotate(${-mod(start + 3, 13) * EACH.number})`}>
            <Edge name="numbers" seed={301} />
            <Edge name="hub" seed={302} />
            <g ref={(g) => { faded.current[0] = g; }}>
              {Array.from({ length: 13 }, (_, i) => (
                <SmallDigit
                  key={i} value={i + 1} seed={100 + i} pen={4.6}
                  transform={`rotate(${i * EACH.number}) translate(${NUMBERS - 13 - (numeralHeight(i + 1) * NUMBER_SCALE) / 2} 0) rotate(-90) scale(${NUMBER_SCALE})`}
                />
              ))}
            </g>
          </g>
        </g>
        <g transform={`translate(${RING_X} ${CY})`}>
          <g ref={ring} transform={`rotate(${-mod(start + 19, 20) * EACH.sign})`}>
            <Edge name="inner" seed={303} />
            <Edge name="outer" seed={304} />
            <g ref={(g) => { faded.current[1] = g; }}><DaySigns signs={signs} /></g>
          </g>
        </g>
        <g mask="url(#year-mask)">
          <g transform={`translate(${YEAR_X} ${CY})`}>
            <g ref={year} transform={`rotate(${mod(start + 348, 365) * EACH.year})`}>
              <g ref={(g) => { faded.current[2] = g; }}>
                {Array.from({ length: 9 }, (_, i) => mod(days - 4 + i + 348, 365)).map((index) => (
                  <YearDay key={index} index={index} />
                ))}
              </g>
            </g>
          </g>
        </g>
        <g ref={reading} className="window" pointerEvents="none">
          <ReadingWindow days={days} />
        </g>
      </svg>
      <div className="controls wheel-controls">
        <button type="button" className="toggle" onClick={() => onTurn(Math.max(first, goal.current - 1))}>Day back</button>
        <button type="button" className="toggle" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
        <button type="button" className="toggle" onClick={() => onTurn(Math.min(last, goal.current + 1))}>Day forward</button>
        <button
          type="button" className="toggle"
          onClick={() => {
            const now = new Date();
            onTurn(Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000) + 2440588);
          }}
        >
          Today
        </button>
      </div>
    </>
  );
}
