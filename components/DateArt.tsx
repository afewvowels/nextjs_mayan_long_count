"use client";

import { DIGIT_H, DIGIT_W, numeralHeight } from "@/lib/ink";
import { DAY_SIGNS, LONG_COUNT_PLACES, MONTHS, type MayanDate } from "@/lib/mayan";
import { Digit } from "./Digit";
import { Glyph, useGlyph } from "./Glyph";
import { useSettings } from "./Settings";

const GAP = 26;
const PAD = 6;

/** The five Long Count digits in a line, in the same order as 13.0.14.3.15. */
export function LongCountRow({ date }: { date: MayanDate | null }) {
  const { settings } = useSettings();
  const width = 5 * DIGIT_W + 4 * GAP + PAD * 2;
  return (
    <svg className="count" viewBox={`0 0 ${width} ${DIGIT_H + PAD * 2 + (settings.labels ? 28 : 0)}`} role="img" aria-label={date ? `Long Count ${date.longCount}` : "Long Count"}>
      {date?.digits.map((value, i) => (
        <g key={i} transform={`translate(${PAD + DIGIT_W / 2 + i * (DIGIT_W + GAP)} 0)`}>
          <Digit value={value} x={0} y={PAD + DIGIT_H / 2} seed={70 + i} />
          {settings.labels && (
            <text y={DIGIT_H + PAD + 22} textAnchor="middle" className="label">
              {value} <tspan className="unit">{LONG_COUNT_PLACES[i].name}</tspan>
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

const BLOCK = 240;
const MIDDLE = 66;

/**
 * The day and month signs with their numbers. The numbers stand on end to the left of each sign,
 * dots outward, as they do in carved inscriptions.
 */
export function DateGlyphs({ date, alwaysLabel = false }: { date: MayanDate | null; alwaysLabel?: boolean }) {
  const { settings } = useSettings();
  const labels = alwaysLabel || settings.labels;
  return (
    <svg
      className="date-glyphs" viewBox={`0 0 ${BLOCK * 2} ${labels ? 166 : 132}`} role="img"
      aria-label={date ? `${date.tzolkin} ${date.haab}` : "Calendar signs"}
    >
      {date && (
        <>
          <Sign center={BLOCK * 0.5} number={date.dayNumber} file={`day-${date.daySign}`} name={DAY_SIGNS[date.daySign]} seed={80} label={labels} />
          <Sign center={BLOCK * 1.5} number={date.monthDay} file={`month-${date.month}`} name={MONTHS[date.month]} seed={81} label={labels} />
        </>
      )}
    </svg>
  );
}

type SignProps = { center: number; number: number; file: string; name: string; seed: number; label: boolean };

function Sign({ center, number, file, name, seed, label }: SignProps) {
  const drawing = useGlyph(file);
  const tall = numeralHeight(number);
  const left = center - (tall + 9 + (drawing?.w ?? 92)) / 2;
  return (
    <g>
      <g transform={`translate(${left + tall / 2} ${MIDDLE}) rotate(-90)`}>
        <Digit value={number} x={0} y={0} seed={seed} />
      </g>
      {drawing && <Glyph drawing={drawing} x={left + tall + 9} y={MIDDLE} />}
      {label && (
        <text x={center} y={156} textAnchor="middle" className="label">
          {number} <tspan className="unit">{name}</tspan>
        </text>
      )}
    </g>
  );
}
