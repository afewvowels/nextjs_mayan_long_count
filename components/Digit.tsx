"use client";

import { useEffect, useRef, useState } from "react";
import { drawChange, drawDigit } from "@/lib/ink";
import { currentFrame, isStill, onSquiggle } from "@/lib/squiggle";

type Props = {
  value: number;
  x: number;
  y: number;
  /** Any whole number. Different seeds give differently bent lines. */
  seed: number;
  /** Length of the change animation in milliseconds. */
  duration?: number;
  /** True when this digit counts up because the one below it filled. */
  carries?: boolean;
};

export function Digit({ value, x, y, seed, duration = 750, carries = false }: Props) {
  const fill = useRef<SVGPathElement>(null);
  const line = useRef<SVGPathElement>(null);
  const shown = useRef(value);
  // React only writes the first drawing. After that the paths are updated directly.
  const [first] = useState(() => drawDigit(value, seed, 0));

  useEffect(() => {
    let raf = 0;
    let busy = false;
    const put = (d: { fill: string; line: string }) => {
      fill.current?.setAttribute("d", d.fill);
      line.current?.setAttribute("d", d.line);
    };
    const settle = () => {
      busy = false;
      put(drawDigit(value, seed, currentFrame()));
    };

    const from = shown.current;
    shown.current = value;
    if (from === value || isStill() || document.hidden) {
      settle();
    } else {
      busy = true;
      const start = performance.now();
      const step = (now: number) => {
        const t = (now - start) / duration;
        if (t >= 1) return settle();
        put(drawChange(from, value, Math.max(0, t), carries, seed, currentFrame()));
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    const stop = onSquiggle((frame) => {
      if (!busy) put(drawDigit(value, seed, frame));
    });
    return () => {
      cancelAnimationFrame(raf);
      stop();
    };
  }, [value, seed, duration, carries]);

  return (
    <g transform={`translate(${x} ${y})`}>
      <path ref={fill} d={first.fill} className="ink-fill" suppressHydrationWarning />
      <path ref={line} d={first.line} className="ink-line" suppressHydrationWarning />
    </g>
  );
}
