"use client";

import { useEffect, useRef, useState } from "react";
import { wobble } from "@/lib/ink";
import { currentFrame, onSquiggle } from "@/lib/squiggle";

export type Drawing = { w: number; h: number; path: string };

const drawings = new Map<string, Promise<Drawing | null>>();

export function loadGlyph(name: string) {
  let hit = drawings.get(name);
  if (!hit) {
    hit = fetch(`/glyphs/${name}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d?.path ? d : null))
      .catch(() => null);
    drawings.set(name, hit);
  }
  return hit;
}

/** Loads a sign from public/glyphs, such as "day-14". Null until it arrives. */
export function useGlyph(name: string): Drawing | null {
  const [loaded, setLoaded] = useState<{ name: string; drawing: Drawing | null }>();
  useEffect(() => {
    let live = true;
    loadGlyph(name).then((drawing) => live && setLoaded({ name, drawing }));
    return () => {
      live = false;
    };
  }, [name]);
  return loaded?.name === name ? loaded.drawing : null;
}

/** Draws a sign with its left edge at x and its middle at y. */
export function Glyph({ drawing, x, y }: { drawing: Drawing; x: number; y: number }) {
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const frames: string[] = [];
    const show = (frame: number) => {
      frames[frame] ??= wobble(drawing.path, 900, frame);
      path.current?.setAttribute("d", frames[frame]);
    };
    show(currentFrame());
    return onSquiggle(show);
  }, [drawing]);

  return <path ref={path} className="ink-fill" d={drawing.path} transform={`translate(${x} ${y - drawing.h / 2})`} />;
}
