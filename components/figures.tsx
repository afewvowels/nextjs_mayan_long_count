"use client";

import { useEffect, useState } from "react";
import { LONG_COUNT_PLACES, base20, mayanDate, type MayanDate } from "@/lib/mayan";
import { useSettings } from "./Settings";
import { Columns, Stack } from "./Stack";

/** Re-renders on every step of the given length. Null until the page is live in a browser. */
export function useNow(stepMs: number, offsetMs: () => number = () => 0): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const date = new Date();
      setNow(date);
      const into = (date.getTime() - offsetMs()) % stepMs;
      timer = setTimeout(tick, Math.max(20, stepMs - into + 4));
    };
    tick();
    return () => clearTimeout(timer);
    // offsetMs is only read when a tick is scheduled.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepMs]);
  return now;
}

const midnight = () => new Date().setHours(0, 0, 0, 0);

export const longDate = (date: Date, weekday = false) =>
  date.toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric", ...(weekday && { weekday: "long" }),
  });

export function LongCountStack({ date, duration }: { date: MayanDate; duration?: number }) {
  return (
    <Stack
      duration={duration}
      label={`Long Count ${date.longCount}`}
      rows={LONG_COUNT_PLACES.map((place, i) => ({
        value: date.digits[i],
        unit: place.name,
        note: place.days === 1 ? "1 day each" : `${place.days.toLocaleString("en-US")} days each`,
      }))}
    />
  );
}

export function today(now: Date) {
  return mayanDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export const TIME_MODES = [
  { id: "clock", name: "Hours and minutes" },
  { id: "day", name: "Day in twenties" },
  { id: "unix", name: "Unix time" },
] as const;

export type TimeMode = (typeof TIME_MODES)[number]["id"];

export function Clock() {
  const { settings } = useSettings();
  const now = useNow(1000);
  const h = now?.getHours() ?? 0;
  const m = now?.getMinutes() ?? 0;
  const s = now?.getSeconds() ?? 0;
  const hours = settings.hours24 ? base20(h, 2) : [h % 12 || 12];
  return (
    <figure>
      <Columns
        label={now ? `The time is ${now.toLocaleTimeString("en-US", { timeStyle: "short" })}` : "Clock"}
        columns={[
          { digits: hours, unit: settings.hours24 ? "hours" : h < 12 ? "a.m." : "p.m." },
          { digits: base20(m, 2), unit: "min" },
          { digits: base20(s, 2), unit: "sec" },
        ]}
      />
      <figcaption>
        The time now. Minutes and seconds pass 19, so they take two digits: the top one counts twenties.
      </figcaption>
    </figure>
  );
}

const DAY_STEP = 86400000 / 20 ** 4;

export function DayInTwenties() {
  const now = useNow(DAY_STEP, midnight);
  const elapsed = now ? now.getTime() - new Date(now).setHours(0, 0, 0, 0) : 0;
  // Capped for the 25-hour day when clocks go back.
  const digits = base20(Math.min(20 ** 4 - 1, elapsed / DAY_STEP), 4);
  const notes = ["1 hr 12 min each", "3 min 36 sec each", "10.8 sec each", "0.54 sec each"];
  const units = ["twentieths", "of a twentieth", "of those", "of those"];
  return (
    <figure>
      <Stack
        label="Time since midnight as a base-20 fraction of the day"
        duration={380}
        rows={digits.map((value, i) => ({ value, unit: units[i], note: notes[i] }))}
      />
      <figcaption>
        The day since midnight, cut into twenty parts, then twenty again, four times over. No hours at all.
      </figcaption>
    </figure>
  );
}

const UNIX_PACE = [
  "one every second", "one every 20 seconds", "one every 6 min 40 sec", "one every 2 hr 13 min",
  "one every 44 hours", "one every 37 days", "one every 2 years", "one every 40.6 years",
];

export function UnixTime() {
  const now = useNow(1000);
  const seconds = now ? Math.floor(now.getTime() / 1000) : 0;
  const digits = base20(seconds, 8);
  return (
    <figure>
      <Stack
        label={`Unix time ${seconds}`}
        rows={digits.map((value, i) => {
          const power = digits.length - 1 - i;
          return { value, unit: `× ${(20 ** power).toLocaleString("en-US")}`, note: UNIX_PACE[power] ?? "" };
        })}
      />
      <figcaption>
        Seconds since the start of 1970 (UTC), in pure base 20: <span className="tick">{seconds.toLocaleString("en-US")}</span>.
      </figcaption>
    </figure>
  );
}

export function TimeFigure({ mode }: { mode: TimeMode }) {
  if (mode === "day") return <DayInTwenties />;
  if (mode === "unix") return <UnixTime />;
  return <Clock />;
}
