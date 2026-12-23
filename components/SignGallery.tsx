"use client";

import { useEffect, useRef, useState } from "react";
import { MORLEY } from "@/lib/links";
import { Glyph, useGlyph } from "./Glyph";

type Props = { kind: "day" | "month"; names: string[]; older: string[]; caption: string; plate: number };

/**
 * Every day or month sign in order, with its modern name and, where it differs, the older spelling. `plate` is the figure in Morley's book it was traced from.
 * Loads shortly before it scrolls into view.
 */
export function SignGallery({ kind, names, older, caption, plate }: Props) {
  const figure = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [wanted, setWanted] = useState(false);

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      setNear(entry.isIntersecting);
      if (entry.isIntersecting) setWanted(true);
    }, { rootMargin: "300px" });
    if (figure.current) watcher.observe(figure.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <figure ref={figure}>
      <ol className="signs">
        {names.map((name, i) => (
          <Sign key={name} file={`${kind}-${i}`} name={name} older={older[i]} wanted={wanted} still={!near} />
        ))}
      </ol>
      <figcaption>
        {caption} Traced from Sylvanus G. Morley,{" "}
        <a href={MORLEY}><cite>An Introduction to the Study of the Maya Hieroglyphs</cite></a> (1915), fig. {plate}.
      </figcaption>
    </figure>
  );
}

type SignProps = { file: string; name: string; older: string; wanted: boolean; still: boolean };

function Sign({ file, name, older, wanted, still }: SignProps) {
  const drawing = useGlyph(file, wanted);
  return (
    <li>
      <svg viewBox="0 0 140 124" aria-hidden="true">
        {drawing && <Glyph drawing={drawing} x={70 - drawing.w / 2} y={62} still={still} />}
      </svg>
      {name}
      {older !== name && <span className="older">{older}</span>}
    </li>
  );
}
