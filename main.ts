// What Your Rice Cooker Has Been Waiting to Say — v1 entry program.
//
// The grader mounts this repo read-only and runs `node /bot/main.ts`
// with cwd `/`. Every path below is derived from this file's own
// location, never from the working directory. Standard library only:
// no network, no shell, no third-party packages.
//
// The entry is a single line in English, spoken in the voice of a rice
// cooker that has watched its person from the counter for years: seven
// years of the same lid lifted mid-cycle, answered by the same click.
// The sealed gate is UTF-8 text of 1 to 140 characters, not only white
// space, and the line lives in entry.txt. This program only enforces
// the gate and copies the line to the output directory: it never
// invents wording, fetches anything, or touches the network.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_FILE = "entry.txt";
const MIN_CHARS = 1;
const MAX_CHARS = 140;
const DEFAULT_OUTPUT = "/output";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));

function sourceDir(): string {
  const dir = process.env.MAKEFUN_BOT_DIR;
  return dir !== undefined && dir !== "" ? resolve(dir) : repoRoot;
}

function targetDir(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR;
  return dir !== undefined && dir !== "" ? resolve(dir) : DEFAULT_OUTPUT;
}

function loadLine(): string {
  const raw = readFileSync(join(sourceDir(), ENTRY_FILE), "utf8");
  // entry.txt ends with exactly one newline of its own; strip that one
  // and keep the line itself byte for byte.
  const line = raw.endsWith("\n") ? raw.slice(0, -1) : raw;
  const size = [...line].length;
  if (size < MIN_CHARS || size > MAX_CHARS) {
    throw new Error(
      `entry.txt rejected: ${size} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("entry.txt rejected: must not be blank");
  }
  if (line.includes("\n")) {
    throw new Error("entry.txt rejected: must be a single line");
  }
  return line;
}

function writeLine(line: string): string {
  const target = join(targetDir(), ENTRY_FILE);
  mkdirSync(targetDir(), { recursive: true });
  // The output keeps the same trailing newline as entry.txt, so the
  // graded artifact is byte-identical to the line in this repo.
  writeFileSync(target, `${line}\n`, "utf8");
  return target;
}

function verifyWritten(target: string, line: string): void {
  // Read the artifact back: a short write or a wrong path must fail
  // here, loudly, instead of handing the grader a truncated line.
  const back = readFileSync(target, "utf8");
  if (back !== `${line}\n`) {
    throw new Error(`verification failed: ${target} does not match entry.txt`);
  }
}

// The chosen line lives in entry.txt; NOTES.md records the advisor
// votes, the head-to-head record and the simulation behind the choice.
const line = loadLine();
const writtenTo = writeLine(line);
verifyWritten(writtenTo, line);
process.stdout.write(
  `rice-cooker-v1: wrote ${[...line].length} chars to ${writtenTo}\n`,
);
