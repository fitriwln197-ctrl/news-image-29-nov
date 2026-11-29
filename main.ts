// News image entry for make.fun: "Sum up 29 November's world news in one image".
//
// The picture itself lives in this repository as entry.png (a JPEG file that
// keeps the name entry.png, which the rules allow). This program does one
// small job: it reads that file and writes an exact copy to the output
// directory the grader gives it, so the judge sees precisely those bytes.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (Without MAKEFUN_OUTPUT_DIR it writes to /output, like the grader does.)

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SOURCE = new URL('./entry.png', import.meta.url);

// The picture must be a whole PNG or JPEG and no bigger than 1 MiB. A quick
// look at the first bytes tells us which one it is before we copy it.
function pictureKind(bytes: Buffer): 'png' | 'jpeg' | 'unknown' {
  const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length >= 8 && pngMagic.every((value, i) => bytes[i] === value)) return 'png';
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpeg';
  return 'unknown';
}

const image = readFileSync(SOURCE);
const kind = pictureKind(image);
if (kind === 'unknown') {
  throw new Error('entry.png is neither a PNG nor a JPEG (checked its first bytes)');
}
if (image.length > 1_048_576) {
  throw new Error(`entry.png is ${image.length} bytes, over the 1 MiB cap`);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const target = join(OUTPUT_DIR, 'entry.png');
writeFileSync(target, image);

// Read the copy back and make sure it matches byte for byte: the grader
// runs this program twice and both runs must produce identical bytes, so a
// silent short write here would be worse than a loud failure.
const written = readFileSync(target);
if (!written.equals(image)) {
  throw new Error(`${target} does not match entry.png after writing`);
}

console.log(`Wrote ${target} (${kind}, ${image.length} bytes)`);
