"use client";

import Link from "next/link";
import { useState } from "react";
import { ANCIENT_AMERICAS, KEITH } from "@/lib/links";
import {
  CORRELATION, DAY_SIGNS, LAST_DATE, MONTHS, OLDER_DAY_SIGNS, OLDER_MONTHS,
  base20, fromJulianDay, gregorian, julianDay, mayanDate, mayanDay, readLongCount,
} from "@/lib/mayan";
import { DIGIT_H, DIGIT_W } from "@/lib/ink";
import { DateGlyphs, LongCountRow } from "./DateArt";
import { Digit } from "./Digit";
import { LongCountStack, TIME_MODES, TimeFigure, longDate, today, useNow, type TimeMode } from "./figures";
import { Toggle } from "./Settings";
import { SignGallery } from "./SignGallery";
import { Stack } from "./Stack";
import { Wheels } from "./Wheels";

export function Plate() {
  const now = useNow(1000);
  const date = now && today(now);
  const [mode, setMode] = useState<TimeMode>("clock");

  return (
    <main>
      <header className="hero">
        <LongCountRow date={date} />
        <DateGlyphs date={date} />
        <h1>{date ? <>Today is {date.longCount}</> : "The Maya Long Count"}</h1>
        <p className="lede">
          {date && now ? (
            longDate(now, true)
          ) : (
            "Today’s date in the Maya calendars."
          )}
        </p>
        <div className="controls">
          <Toggle name="labels">Labels</Toggle>
          <Toggle name="squiggle">Squiggle</Toggle>
          <Toggle name="chalk">Chalkboard</Toggle>
          <Link href={`/wall?show=${mode === "clock" ? "unix" : mode}`} className="toggle">Wall mode</Link>
        </div>
      </header>

      <section className="pair">
        <div>
          <figure>
            <LongCountStack date={date ?? mayanDate(2012, 12, 21)} />
            <figcaption>
              The Long Count: days since August 11, 3114 BC, stacked with the largest unit on top.
            </figcaption>
          </figure>
        </div>
        <div>
          <div className="choices" role="group" aria-label="Ways to show the time">
            {TIME_MODES.map((m) => (
              <button key={m.id} type="button" className="toggle" aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>
                {m.name}
              </button>
            ))}
            {mode === "clock" && <Toggle name="hours24">24-hour</Toggle>}
          </div>
          <TimeFigure mode={mode} />
        </div>
      </section>

      <Converter />
      <Lesson />
      <section>
        <h2>The day signs</h2>
        <p>
          Twenty named days follow one another in this order, and after Ajaw comes Imix again. Each is paired with a
          number from 1 to 13, and the two together make a 260-day calendar.
        </p>
        <SignGallery kind="day" names={DAY_SIGNS} older={OLDER_DAY_SIGNS} caption="The twenty day signs, as carved in stone." plate={16} />
      </section>
      <section>
        <h2>The month signs</h2>
        <p>
          The 365-day year has eighteen months of 20 days, plus a short one at the end: the five days of Wayeb’. Days
          are counted from 0, so a month runs from 0 to 19. The Maya wrote day 0 with a “seating” sign; this site
          uses the shell.
        </p>
        <SignGallery kind="month" names={MONTHS} older={OLDER_MONTHS} caption="The nineteen month signs, from Pop to Wayeb’." plate={19} />
      </section>

      <footer>
        <p>
          Dates use the standard GMT correlation (584283) between the Maya and Gregorian calendars. Some
          scholars prefer a slightly different one, which moves every date by a day or two. The day here changes
          at your local midnight.
        </p>
        <p>
          Inspired by <a href={ANCIENT_AMERICAS}>Ancient Americas</a> on YouTube. Made by{" "}
          <a href={KEITH}>Keith Smith</a>. <Link href="/about">About this site</Link>
        </p>
      </footer>
    </main>
  );
}

// The wheels and the Long Count field reach back to 0.0.0.0.0. The date field can only show years from AD 1.
const FIRST_DAY = CORRELATION;
const FIRST_AD = julianDay(1, 1, 1);
const LAST_DAY = julianDay(4772, 10, 12);

function toText(day: number) {
  if (day < FIRST_AD) return "";
  const [y, m, d] = fromJulianDay(day);
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function toDay(text: string): number | null {
  if (!/^\d{4}-\d\d-\d\d$/.test(text) || text < "0001-01-01" || text > LAST_DATE) return null;
  const [y, m, d] = text.split("-").map(Number);
  return julianDay(y, m, d);
}

const COUNT_ERRORS = {
  shape: "Enter five numbers, such as 9.8.9.13.0.",
  range: "The fourth number goes up to 17, and the others up to 19.",
};

function Converter() {
  const [day, setDay] = useState(() => julianDay(2012, 12, 21));
  const [text, setText] = useState("2012-12-21");
  const [count, setCount] = useState("13.0.0.0.0");
  const [countLeft, setCountLeft] = useState(false);
  const [turning, setTurning] = useState(false);
  const date = mayanDay(day);

  const dateError = toDay(text) === null && !(text === "" && day < FIRST_AD)
    ? "Enter a full date between the years 1 and 4772." : "";
  // Don't complain about a Long Count that is still being typed.
  const read = readLongCount(count);
  const countError = typeof read === "string" && (countLeft || read === "range") ? COUNT_ERRORS[read] : "";

  const choose = (next: number) => {
    setDay(next);
    setText(toText(next));
    setCount(mayanDay(next).longCount);
  };

  return (
    <section className="finder">
      <div>
        <h2>Find any date</h2>
        <p>
          <strong>
            <span className="for-mouse">Click and drag the wheels</span>
            <span className="for-touch">Drag the wheels</span> to spin to a date,
          </strong>{" "}
          or type one in, like your birthday. Enter a Long Count to get its calendar date. The wheels start on the
          famous day when the count reached 13.0.0.0.0.
        </p>
        <div className="fields">
          <div>
            <label htmlFor="date">Calendar date</label>
            <input
              id="date" type="date" value={text} min="0001-01-01" max={LAST_DATE}
              aria-describedby="date-error" aria-invalid={dateError !== ""}
              onChange={(e) => {
                setText(e.target.value);
                const next = toDay(e.target.value);
                if (next === null) return;
                setDay(next);
                setCount(mayanDay(next).longCount);
              }}
            />
            <p id="date-error" className="error" aria-live="polite">{dateError}</p>
          </div>
          <div>
            <label htmlFor="count">Long Count</label>
            <input
              id="count" type="text" inputMode="decimal" autoComplete="off" spellCheck={false} value={count}
              aria-describedby="count-error" aria-invalid={countError !== ""}
              onFocus={() => setCountLeft(false)}
              onBlur={() => setCountLeft(true)}
              onChange={(e) => {
                setCount(e.target.value);
                const next = readLongCount(e.target.value);
                if (typeof next !== "number") return;
                setDay(next);
                setText(toText(next));
              }}
            />
            <p id="count-error" className="error" aria-live="polite">{countError}</p>
          </div>
        </div>
        <figure>
          <Wheels day={day} first={FIRST_DAY} last={LAST_DAY} onTurn={choose} onBusy={setTurning} />
          <p className="answer" aria-live={turning ? "off" : "polite"}>
            <strong>{date.longCount}</strong>
            <span>{gregorian(day)}</span>
            <span className="sr-only">{date.tzolkin} {date.haab}</span>
          </p>
          <DateGlyphs date={date} alwaysLabel />
          <figcaption>
            The date is read where the wheels meet: a number from 1 to 13, one of 20 day signs, and a day of the
            365-day year. Each wheel moves one tooth a day, and the same three meet again after 52 years.
          </figcaption>
        </figure>
      </div>
      <figure>
        <LongCountStack date={date} duration={turning ? 220 : undefined} />
        <figcaption>{gregorian(day)}, in the Long Count.</figcaption>
      </figure>
    </section>
  );
}

function Lesson() {
  const [count, setCount] = useState(18);
  const digits = base20(count, 2);
  return (
    <section>
      <h2>How to read the numerals</h2>
      <p className="measure">
        A dot is one, a bar is five, and a shell is zero. Those three marks make every digit from 0 to 19.
      </p>
      <figure>
        <ol className="numerals" start={0}>
          {Array.from({ length: 20 }, (_, n) => (
            <li key={n}>
              <svg viewBox={`0 0 ${DIGIT_W + 8} ${DIGIT_H + 8}`} role="img" aria-label={String(n)}>
                <Digit value={n} x={DIGIT_W / 2 + 4} y={DIGIT_H / 2 + 4} seed={40 + n} />
              </svg>
              <span aria-hidden="true">{n}</span>
            </li>
          ))}
        </ol>
        <figcaption>All twenty digits.</figcaption>
      </figure>
      <div className="pair">
        <div>
          <h3>Carrying</h3>
          <p>
            Five dots become a bar. When a digit would need a fourth bar, it empties to a shell and one dot
            moves up a level, where it’s worth twenty.
          </p>
          <p>
            The Long Count breaks that rule once. Its second digit from the bottom, the winal, goes back to zero
            at 18, so that a tun comes to 360 days, close to a year.
          </p>
          <p className="controls">
            <button type="button" className="button" onClick={() => setCount((n) => (n + 1) % 400)}>Add one</button>
            <button type="button" className="toggle" onClick={() => setCount(18)}>Start over</button>
          </p>
        </div>
        <figure>
          <Stack
            label={`${count} in Maya numerals`}
            rows={[
              { value: digits[0], unit: digits[0] === 1 ? "twenty" : "twenties", note: "20 each" },
              { value: digits[1], unit: digits[1] === 1 ? "one" : "ones", note: "1 each" },
            ]}
          />
          <figcaption aria-live="polite">{count} in Maya numerals.</figcaption>
        </figure>
      </div>
    </section>
  );
}
