"use client";

import { DIGIT_H, DIGIT_W } from "@/lib/ink";
import { Digit } from "./Digit";
import { useSettings } from "./Settings";

const PITCH = DIGIT_H + 14;
const PAD = 6;

export type Row = { value: number; unit: string; note: string };

/** Digits stacked highest place on top, with a leader line and label for each. */
export function Stack({ rows, label, duration }: { rows: Row[]; label: string; duration?: number }) {
  const { settings } = useSettings();
  const width = settings.labels ? 330 : DIGIT_W + PAD * 2;
  const height = rows.length * PITCH - 14 + PAD * 2;
  const middle = PAD + DIGIT_W / 2;
  return (
    <svg className="stack" viewBox={`0 0 ${width} ${height}`} style={{ width: `${width / 16}rem` }} role="img" aria-label={label}>
      {rows.map((row, i) => {
        const y = PAD + DIGIT_H / 2 + i * PITCH;
        // Count from the bottom so a digit keeps its drawing if a new place appears on top.
        const place = rows.length - i;
        return (
          <g key={place}>
            <Digit value={row.value} x={middle} y={y} seed={place} duration={duration} carries={place > 1} />
            {settings.labels && (
              <g>
                <line className="leader" x1={PAD + DIGIT_W + 10} x2={PAD + DIGIT_W + 40} y1={y} y2={y} />
                <text x={PAD + DIGIT_W + 48} y={y + 3} className="label">
                  {row.value} <tspan className="unit">{row.unit}</tspan>
                </text>
                <text x={PAD + DIGIT_W + 48} y={y + 21} className="note">{row.note}</text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export type Column = { digits: number[]; unit: string };

/** Hours, minutes and seconds side by side. */
export function Columns({ columns, label }: { columns: Column[]; label: string }) {
  const { settings } = useSettings();
  const gap = 34;
  const width = columns.length * DIGIT_W + (columns.length - 1) * gap + PAD * 2;
  const body = 2 * PITCH - 14;
  const height = body + PAD * 2 + (settings.labels ? 44 : 0);
  return (
    <svg className="stack" viewBox={`0 0 ${width} ${height}`} style={{ width: `${width / 16}rem` }} role="img" aria-label={label}>
      {columns.map(({ digits, unit }, c) => {
        const x = PAD + DIGIT_W / 2 + c * (DIGIT_W + gap);
        const top = PAD + (body - (digits.length * PITCH - 14)) / 2 + DIGIT_H / 2;
        return (
          <g key={unit}>
            {digits.map((value, i) => (
              <Digit key={digits.length - i} value={value} x={x} y={top + i * PITCH} seed={20 + c * 3 + i} carries={i < digits.length - 1} />
            ))}
            {settings.labels && (
              <text x={x} y={height - 12} textAnchor="middle" className="label">
                {digits.reduce((sum, d) => sum * 20 + d, 0)} <tspan className="unit">{unit}</tspan>
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
