import type { Metadata } from "next";
import Link from "next/link";
import { ANCIENT_AMERICAS, KEITH, MORLEY } from "@/lib/links";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About the Maya Long Count site",
  description: "Who made this site, what inspired it and how the dates are worked out.",
};

export default function About() {
  return (
    <main className="about">
      <header>
        <h1>About this site</h1>
      </header>
      <p>
        I’m Keith Smith, and I made this to see today’s date and time in Maya numerals. You can find my other
        projects at <a href={KEITH}>keithbsmith.com</a>.
      </p>
      <h2>Inspiration</h2>
      <p>
        This site was inspired by <a href={ANCIENT_AMERICAS}>Ancient Americas</a>, a YouTube channel about the
        history of the Americas before Columbus. The channel isn’t involved with this site, so any mistakes here
        are mine.
      </p>
      <h2>The drawings</h2>
      <p>
        The numerals are modeled on the pen drawings in academic books about Maya glyphs, with a little wobble
        borrowed from the cartoon <cite>Home Movies</cite>. They’re drawn by code, so they can act out the
        arithmetic as they count.
      </p>
      <p>
        The day and month signs are traced from Sylvanus Morley’s{" "}
        <a href={MORLEY}>
          <cite>An Introduction to the Study of the Maya Hieroglyphs</cite>
        </a>
        , published by the Smithsonian in 1915 and now in the public domain. They copy signs carved in stone.
      </p>
      <h2>The dates</h2>
      <p>
        Long Count dates use the GMT correlation, 584283, which is the most widely used way to match the Maya and
        Gregorian calendars. Dates before 1582 are given in the Gregorian calendar too, even though nobody was
        using it yet.
      </p>
      <p>
        The meshing wheels are a modern way to picture how the calendars fit together. The cycles are real, but as
        far as anyone knows the Maya didn’t build gears. A true wheel for the 365-day year would be about 18 times
        as wide as the ring of day signs, so only its edge is shown.
      </p>
      <h2>The spellings</h2>
      <p>
        Names are in the modern spelling, where an apostrophe marks a glottal stop. Older books use spellings from
        colonial times, such as Ahau for Ajaw and katun for k’atun. The sign charts give both.
      </p>
      <p><Link href="/">Back to today’s date</Link></p>
    </main>
  );
}
