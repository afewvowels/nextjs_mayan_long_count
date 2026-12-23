"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { LongCountStack, TIME_MODES, TimeFigure, today, useNow } from "./figures";
import { Toggle } from "./Settings";

const VIEWS = [{ id: "date", name: "Long Count" }, ...TIME_MODES] as const;

/** One figure filling the screen. The controls fade away until the pointer moves. */
export function Wall() {
  const asked = useSearchParams().get("show");
  const show = VIEWS.find((v) => v.id === asked)?.id ?? "unix";
  const now = useNow(1000);
  const [awake, setAwake] = useState(true);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const wake = () => {
      setAwake(true);
      clearTimeout(timer);
      timer = setTimeout(() => setAwake(false), 3500);
    };
    wake();
    const events = ["pointermove", "pointerdown", "keydown"] as const;
    events.forEach((e) => addEventListener(e, wake));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => removeEventListener(e, wake));
    };
  }, []);

  return (
    <main className={awake ? "wall" : "wall asleep"}>
      <h1 className="sr-only">Mayan wall clock</h1>
      {show === "date" ? now && <figure><LongCountStack date={today(now)} /></figure> : <TimeFigure mode={show} />}
      <nav className="controls">
        {VIEWS.map((v) => (
          <Link key={v.id} replace href={`/wall?show=${v.id}`} className="toggle" aria-current={v.id === show ? "page" : undefined}>
            {v.name}
          </Link>
        ))}
        <Toggle name="labels">Labels</Toggle>
        <Toggle name="squiggle">Squiggle</Toggle>
        <Toggle name="chalk">Chalkboard</Toggle>
        <button
          type="button" className="toggle"
          onClick={() => {
            if (document.fullscreenElement) document.exitFullscreen();
            else document.documentElement.requestFullscreen?.().catch(() => {});
          }}
        >
          Full screen
        </button>
        <Link href="/" className="toggle">Leave</Link>
      </nav>
    </main>
  );
}
