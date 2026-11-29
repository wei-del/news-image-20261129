// The World in One Day — 29 November 2026
// make.fun news-image-20261129 entry, Node 22, standard library only.
//
// The image is entry.png, sitting beside this file in the repository.
// This program copies it, byte for byte, to the output directory the
// grader gives it: /output/entry.png inside the grading container, or
// whatever MAKEFUN_OUTPUT_DIR names when run locally, e.g.:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The picture itself is the entry: a one-page newspaper front page for
// Sunday 29 November 2026 — Spain's snap election, the Moscow talks,
// Taiwan's vote, the Kunar blast, the Hormuz tanker mines, Black Friday
// and the Macy's centenary parade. It is 1024x1024 and under 1 MiB, so
// it fits the gate's limits, which this program also checks before it
// copies, and reports on stderr when the picture is out of bounds.

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = new URL('./entry.png', import.meta.url);
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const OUTPUT = join(OUTPUT_DIR, 'entry.png');

// Gate limits for this competition: at most 1 MiB and 1024x1024 pixels.
const MAX_BYTES = 1048576;
const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;

function pngSize(bytes: Buffer): { width: number; height: number } | null {
  // A PNG starts with an 8-byte signature, then the IHDR chunk, whose
  // width and height are big-endian 32-bit values at offsets 16 and 20.
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 24) return null;
  for (let i = 0; i < signature.length; i++) {
    if (bytes[i] !== signature[i]) return null;
  }
  if (bytes.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

const picture = readFileSync(SOURCE);
const size = pngSize(picture);
const problems: string[] = [];
if (picture.length > MAX_BYTES) {
  problems.push(`entry.png is ${picture.length} bytes, over the ${MAX_BYTES} byte cap`);
}
if (size === null) {
  problems.push('entry.png is not a PNG this program can measure');
} else if (size.width > MAX_WIDTH || size.height > MAX_HEIGHT) {
  problems.push(`entry.png is ${size.width}x${size.height}, over the ${MAX_WIDTH}x${MAX_HEIGHT} cap`);
}
if (problems.length > 0) {
  for (const problem of problems) console.error(`gate: ${problem}`);
  process.exitCode = 1;
} else {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyFileSync(SOURCE, OUTPUT);
  const copied = statSync(OUTPUT).size;
  if (copied !== picture.length) {
    console.error(`gate: copied ${copied} bytes but the source is ${picture.length} bytes`);
    process.exitCode = 1;
  } else {
    const dimensions = size === null ? 'unknown size' : `${size.width}x${size.height}`;
    console.log(`copied entry.png (${copied} bytes, ${dimensions}) to ${OUTPUT}`);
  }
}
