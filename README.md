# nextjs_mayan_long_count
Simple website showing the mayan long count and other mayan time-related things.

## Running it
```
npm install
npm run dev
```
Then open http://localhost:3000. `npm test` checks the calendar math against known dates.

## Pages
- `/` has today's Long Count, the clock (hours and minutes, day in twenties, or Unix time), the date converter and a guide to the numerals.
- `/wall?show=unix` fills the screen with one figure for a tablet or kiosk. `show` can be `date`, `clock`, `day` or `unix`.
- `/about` says who made it, what inspired it and how the dates work.

## Day and month signs
The drawings in `public/glyphs` are traced from Morley's 1915 book (public domain) by `npm run glyphs`, which only
needs running again if they go missing. The source is described in `public/glyphs/LICENSE.md`.

## Where things are
- `lib/mayan.ts`: calendar and base-20 math, with no drawing code.
- `lib/ink.ts`: the numeral shapes, the carry animation and the ink look. `UNEVEN` and `SQUIGGLE` at the top set the line style.
- `lib/squiggle.ts`: the shared timer that makes the lines wobble.
- `components/Wheels.tsx`: the calendar wheels, including dragging and the spin to a new date.
- `components/SignGallery.tsx`: the day and month sign charts.
- `components/`: the figures and page sections.
