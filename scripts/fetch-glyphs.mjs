// Traces the day and month signs in Morley's 1915 book into public/glyphs.
// Only needed once; the results are committed. See public/glyphs/LICENSE.md.
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { traceInk } from "./convert-glyph.mjs";

const BOOK = "https://www.gutenberg.org/files/43491/43491-h/images/";

// Where each sign sits on its plate: letter in the book, then [left, top, right, bottom] in pixels.
const PLATES = [
  {
    kind: "day",
    file: "fig16.jpg",
    size: [1398, 1817],
    signs: [
      ["Imix", "b", [276, 7, 432, 194]],
      ["Ik", "c", [536, 7, 668, 199]],
      ["Akbal", "e", [985, 9, 1120, 196]],
      ["Kan", "f", [1198, 12, 1354, 196]],
      ["Chicchan", "g", [51, 319, 164, 509]],
      ["Cimi", "i", [571, 329, 720, 516]],
      ["Manik", "j", [796, 329, 947, 518]],
      ["Lamat", "k", [985, 326, 1141, 516]],
      ["Muluc", "m", [96, 629, 245, 819]],
      ["Oc", "o", [552, 629, 699, 826]],
      ["Chuen", "r", [1179, 634, 1326, 826]],
      ["Eb", "t", [226, 937, 403, 1117]],
      ["Ben", "v", [739, 939, 907, 1093]],
      ["Ix", "x", [1212, 939, 1354, 1126]],
      ["Men", "y", [46, 1235, 207, 1422]],
      ["Cib", "z", [299, 1240, 472, 1422]],
      ["Caban", "a'", [557, 1244, 723, 1424]],
      ["Etznab", "c'", [988, 1242, 1141, 1427]],
      ["Cauac", "d'", [1203, 1237, 1345, 1422]],
      ["Ahau", "g'", [394, 1543, 533, 1713]],
    ],
  },
  {
    kind: "month",
    file: "fig19.jpg",
    size: [1398, 1762],
    signs: [
      ["Pop", "a", [47, 39, 171, 213]],
      ["Uo", "b", [300, 41, 421, 213]],
      ["Zip", "d", [706, 39, 862, 216]],
      ["Zotz", "e", [986, 39, 1133, 216]],
      ["Tzec", "h", [275, 333, 417, 500]],
      ["Xul", "i", [522, 330, 667, 502]],
      ["Yaxkin", "k", [1025, 337, 1144, 505]],
      ["Mol", "m", [61, 624, 176, 794]],
      ["Chen", "o", [529, 617, 665, 789]],
      ["Yax", "q", [1036, 624, 1167, 794]],
      ["Zac", "t", [233, 909, 369, 1078]],
      ["Ceh", "v", [706, 906, 832, 1076]],
      ["Mac", "w", [1013, 906, 1144, 1081]],
      ["Kankin", "y", [73, 1198, 190, 1377]],
      ["Muan", "a'", [509, 1202, 646, 1377]],
      ["Pax", "c'", [1213, 1216, 1323, 1383]],
      ["Kayab", "d'", [70, 1494, 213, 1661]],
      ["Cumku", "g'", [699, 1498, 821, 1670]],
      ["Uayeb", "i'", [1192, 1496, 1339, 1666]],
    ],
  },
];

const out = new URL("../public/glyphs/", import.meta.url);
await mkdir(out, { recursive: true });
for (const { kind, file, size, signs } of PLATES) {
  const response = await fetch(BOOK + file);
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
  const { data, info } = await sharp(Buffer.from(await response.arrayBuffer()))
    .toColourspace("b-w").raw().toBuffer({ resolveWithObject: true });
  if (info.width !== size[0] || info.height !== size[1] || info.channels !== 1) {
    throw new Error(`${file} isn't the scan these positions were measured on.`);
  }
  const page = { data, w: info.width, h: info.height };
  for (const [i, [name, letter, box]] of signs.entries()) {
    await writeFile(new URL(`${kind}-${i}.json`, out), JSON.stringify(traceInk(page, box)));
    console.log(`${kind}-${i}  ${name} (${file} ${letter})`);
  }
}
console.log("Done: 20 day signs and 19 month signs.");
