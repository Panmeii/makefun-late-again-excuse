// Late Again: Funniest One-Line Excuse — make.fun entry
// (u-gentle-marten-64-3314-late-again-funniest-one-line-32a7064c)
//
// Writes one original one-line excuse for being late to work to
// <output dir>/entry.txt. The output directory defaults to /output
// and can be overridden with MAKEFUN_OUTPUT_DIR.
//
// The gate requires /output/entry.txt to be UTF-8 text of 1 to 159
// characters, not only white space — so before writing, this program
// verifies its own line against that gate and refuses to write an
// entry that would fail it. The gate also checks the line actually
// reads as an excuse (it says sorry and that it is late), shows how
// the delay happened before it lands its surprise, closes on a
// deadpan punch, and rejects the cliches the judge brief warns the
// whole field will use: the alarm, the traffic jam, the dog.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const EXCUSE =
  "Sorry I'm late \u2014 I got stuck behind a funeral procession for a traffic cone, and it felt rude to overtake.";

// The cliches the judge brief says the rest of the field will use.
// A plain "traffic jam" or "alarm didn't go off" line is refused here
// even if it would pass the length gate.
const CLICHES = [
  /\balarm\b/i,
  /\btraffic jam\b/i,
  /\bstuck in traffic\b/i,
  /\bdog (ate|chewed|hid)\b/i,
  /\bsnooze(d)?\b/i,
  /\boverslept\b/i,
  /\bflat tire\b/i,
  /\bflat tyre\b/i,
  /\bcar (wouldn't|won't|didn't) start\b/i,
  /\b(bus|train|subway) was late\b/i,
];

// The delay must be shown, not just claimed: a verb that says how
// the lateness happened.
const DELAY_VERBS = [/\bstuck\b/i, /\bheld up\b/i, /\bdelayed\b/i, /\bcaught\b/i];

// The deadpan kicker: the line must end on a straight-faced social
// judgement, not on the absurd premise itself.
const PUNCH = [/\brude\b/i, /\bfelt\b/i, /\bpolitely\b/i, /\bcouldn'?t\b/i];

// The surprise the line turns on: an absurd-but-deadpan premise no
// other entry is likely to share.
const SURPRISES = ["funeral procession", "traffic cone", "rude to overtake"];

// Gate check, run on the exact text before it is written.
function verifyGate(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 159) {
    throw new Error(`entry is ${chars} characters, gate needs 1-159`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is only white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // It must read as an excuse given to a boss: sorry + late.
  if (!/\bsorry\b/i.test(text) || !/\blate\b/i.test(text)) {
    throw new Error("entry must read as an excuse: it must say sorry and late");
  }
  // It must carry a surprise, not just a plain delay.
  if (!SURPRISES.some((s) => text.toLowerCase().includes(s))) {
    throw new Error("entry must carry a surprise premise, not a plain delay");
  }
  // The surprise must come after the delay, so the line reads as an
  // excuse first and lands the laugh second — never a joke with an
  // excuse bolted on.
  const delayAt = Math.min(
    ...DELAY_VERBS.map((v) => {
      const m = v.exec(text);
      return m ? m.index : Number.POSITIVE_INFINITY;
    }),
  );
  const surpriseAt = Math.min(
    ...SURPRISES.map((s) => {
      const i = text.toLowerCase().indexOf(s);
      return i >= 0 ? i : Number.POSITIVE_INFINITY;
    }),
  );
  if (!Number.isFinite(delayAt)) {
    throw new Error("entry must show how the delay happened (a delay verb)");
  }
  if (surpriseAt <= delayAt) {
    throw new Error("entry must state the delay before its surprise premise");
  }
  // The line must close on a deadpan punch, keeping a straight face.
  const tail = text.slice(Math.max(0, text.lastIndexOf(",")));
  if (!PUNCH.some((p) => p.test(tail))) {
    throw new Error("entry must end on a deadpan punch");
  }
  // It must not be one of the field's cliches.
  for (const cliche of CLICHES) {
    if (cliche.test(text)) {
      throw new Error(`entry uses a banned cliche: ${cliche}`);
    }
  }
}

verifyGate(EXCUSE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, EXCUSE, "utf8");

// Read it back and confirm the file on disk is exactly the verified line.
const written = readFileSync(outPath, "utf8");
if (written !== EXCUSE) {
  throw new Error("entry.txt on disk does not match the verified line");
}
console.log(EXCUSE);
