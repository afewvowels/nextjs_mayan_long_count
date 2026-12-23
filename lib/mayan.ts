// Calendar and number math. No drawing code here, so every display mode can share it.

/** GMT correlation: the Julian Day Number of Long Count 0.0.0.0.0. */
export const CORRELATION = 584283;

export const DAY_SIGNS = [
  "Imix", "Ik", "Akbal", "Kan", "Chicchan", "Cimi", "Manik", "Lamat", "Muluc", "Oc",
  "Chuen", "Eb", "Ben", "Ix", "Men", "Cib", "Caban", "Etznab", "Cauac", "Ahau",
];

export const MONTHS = [
  "Pop", "Uo", "Zip", "Zotz", "Tzec", "Xul", "Yaxkin", "Mol", "Chen", "Yax",
  "Zac", "Ceh", "Mac", "Kankin", "Muan", "Pax", "Kayab", "Cumku", "Uayeb",
];

export const LONG_COUNT_PLACES = [
  { name: "baktun", days: 144000 },
  { name: "katun", days: 7200 },
  { name: "tun", days: 360 },
  { name: "uinal", days: 20 },
  { name: "kin", days: 1 },
];

/** Last date before the baktun digit would pass 19 and need a sixth place. */
export const LAST_DATE = "4772-10-12";

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Julian Day Number of a (proleptic) Gregorian date. Month is 1-12. */
export function julianDay(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day + Math.floor((153 * m + 2) / 5) + 365 * y +
    Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045
  );
}

/** The other way around: a Julian Day Number to [year, month, day]. */
export function fromJulianDay(jdn: number): [number, number, number] {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return [
    100 * b + d - 4800 + Math.floor(m / 10),
    m + 3 - 12 * Math.floor(m / 10),
    e - Math.floor((153 * m + 2) / 5) + 1,
  ];
}

export type MayanDate = {
  /** baktun, katun, tun, uinal, kin */
  digits: number[];
  longCount: string;
  tzolkin: string;
  haab: string;
  /** 1-13, with an index into DAY_SIGNS */
  dayNumber: number;
  daySign: number;
  /** 0-19, with an index into MONTHS */
  monthDay: number;
  month: number;
};

export function mayanDate(year: number, month: number, day: number): MayanDate {
  const days = julianDay(year, month, day) - CORRELATION;
  let rest = days;
  const digits = LONG_COUNT_PLACES.map((p) => {
    const d = Math.floor(rest / p.days);
    rest -= d * p.days;
    return d;
  });
  // Day zero was 4 Ahau 8 Cumku.
  const dayNumber = mod(days + 3, 13) + 1;
  const daySign = mod(days + 19, 20);
  const inYear = mod(days + 348, 365);
  const monthDay = inYear % 20;
  const monthIndex = Math.floor(inYear / 20);
  return {
    digits,
    longCount: digits.join("."),
    tzolkin: `${dayNumber} ${DAY_SIGNS[daySign]}`,
    haab: `${monthDay} ${MONTHS[monthIndex]}`,
    dayNumber,
    daySign,
    monthDay,
    month: monthIndex,
  };
}

/** Whole number to base-20 digits, highest place first, padded to `places`. */
export function base20(n: number, places = 1): number[] {
  const out: number[] = [];
  let rest = Math.floor(n);
  do {
    out.unshift(rest % 20);
    rest = Math.floor(rest / 20);
  } while (rest > 0);
  while (out.length < places) out.unshift(0);
  return out;
}
