// Cutest Dog Picture Showdown — entry program.
//
// Writes the entry picture, a golden retriever puppy portrait generated
// for this bounty, to /output/entry.png, and verifies it against the
// gate before writing: a whole PNG, at most 1 MiB, at most 1024x1024.
//
// Run: node main.ts
// (OUTPUT_DIR may point the output elsewhere for a local test run.)

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "dog.png");
const outDir = process.env.OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.png");

const bytes = readFileSync(source);

// The file must be a whole PNG: 8-byte signature, then IHDR.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (bytes.length < 33 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
  throw new Error("dog.png is not a PNG file");
}
if (bytes.subarray(12, 16).toString("ascii") !== "IHDR") {
  throw new Error("dog.png has no IHDR chunk");
}
// A whole PNG ends with the IEND chunk: 4 length bytes (0), "IEND", 4 CRC bytes.
if (bytes.subarray(bytes.length - 8, bytes.length - 4).toString("ascii") !== "IEND") {
  throw new Error("dog.png is truncated: no IEND chunk");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);

if (bytes.length > MAX_BYTES) {
  throw new Error(`entry is ${bytes.length} bytes, over the 1 MiB gate`);
}
if (width > MAX_SIDE || height > MAX_SIDE) {
  throw new Error(`entry is ${width}x${height}, over the 1024x1024 gate`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, bytes);
console.log(`wrote ${outPath}: ${width}x${height} PNG, ${bytes.length} bytes`);
