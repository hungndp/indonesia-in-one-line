// Indonesia in One Line.
// The program writes exactly one line to /output/entry.txt (or
// $MAKEFUN_OUTPUT_DIR): a single line promoting Indonesia to the world,
// built from one concrete 6 AM scene in Bali. No network, no extra files,
// no model calls: the line is fixed text, drafted and graded in the build
// session, rendered byte-identical.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One concrete scene, one price, one consequence. The reader is inside
// the scene ("your" noodle bowl); the booking urge is the consequence,
// never a tacked-on slogan.
const SCENE = "Indonesia at 6 AM: mist over Bali's rice terraces, woodsmoke,";
const PAYOFF =
  "and your 15,000-rupiah noodle bowl that ruins every noodle after it.";

const PARTS = [SCENE, PAYOFF];

function buildLine(): string {
  return `${PARTS.join(" ")}\n`;
}

const LINE = buildLine();

function resolveOutputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

// The gate admits 1-280 UTF-8 chars of non-blank text; refuse to write
// anything outside it rather than ship an invalid entry.
const GATE_MIN = 1;
const GATE_MAX = 280;

function charCount(text: string): number {
  return [...text].length;
}

function checkLine(text: string): void {
  const chars = charCount(text);
  if (chars < GATE_MIN || chars > GATE_MAX) {
    throw new Error(
      `line is ${chars} chars, outside the ${GATE_MIN}-${GATE_MAX} gate`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("line is blank");
  }
  if (text.trim().split("\n").length !== 1) {
    throw new Error("line must be exactly one line");
  }
}

function main(): void {
  const dir = resolveOutputDir();
  checkLine(LINE);
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  // Determinism guard: the file on disk must be byte-identical to the line,
  // in both characters and raw bytes.
  const onDisk = readFileSync(target);
  if (
    onDisk.toString("utf8") !== LINE ||
    onDisk.length !== Buffer.byteLength(LINE, "utf8")
  ) {
    throw new Error("entry.txt on disk differs from the line");
  }
}

main();
