// World News, Saturday 28 November 2026: one image sums up the day.
// Six stories, all events that happened or were first reported on Saturday
// 28 November 2026: the US rejects Iran's claims about retaken tankers and
// the USS Abraham Lincoln as the Hormuz standoff deepens; student-led
// protests turn violent in Tirana on Independence Day, demanding PM Edi
// Rama resign; a Myanmar airstrike kills at least 30 at a village school;
// a magnitude 6.7 quake shakes Kamchatka; Taiwan's local vote gives the
// KMT 11 of 22 mayoral and county races to the ruling DPP's 10; the EU
// backs a 45-billion-euro loan for Ukraine. The image is entry.png beside
// this file (1024x1024 PNG, drawn by newsimage1128-draw.py from those
// reported facts). This program only copies it to the output the sealed
// scorer reads, and refuses to run if the image is missing, so a broken
// entry never ships silently.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_FILE = "entry.png";
const EXPECTED_BYTES = 156203;
// A whole PNG starts with these eight bytes; anything else here means the
// image file was replaced by a truncated download or a wrong file.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Resolve the image next to this script, wherever the grader runs it.
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, ENTRY_FILE);

// Fail loudly on a missing or truncated image; the gate reads the bytes,
// so a short file would score zero instead of failing here.
const info = statSync(source);
if (!info.isFile() || info.size !== EXPECTED_BYTES) {
  throw new Error(
    `entry image ${ENTRY_FILE} is ${info.size} bytes, expected ${EXPECTED_BYTES}`,
  );
}
const bytes = readFileSync(source);
if (!bytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
  throw new Error(`entry image ${ENTRY_FILE} is not a whole PNG file`);
}
// The IHDR chunk follows the 8-byte signature: 4-byte length, "IHDR",
// then width and height as big-endian uint32. The gate allows at most
// 1024x1024, and this entry is drawn at exactly that size.
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(
    `entry image ${ENTRY_FILE} is ${width}x${height}, expected 1024x1024`,
  );
}

mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(source, join(OUT_DIR, ENTRY_FILE));
