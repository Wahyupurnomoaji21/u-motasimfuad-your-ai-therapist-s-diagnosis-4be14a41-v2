// Your AI Therapist's Diagnosis (v2) — one deadpan clinical line.
//
// The judge brief rewards, in order: a real diagnosis an AI therapist
// hands its human; a turn the reader never sees coming, landing at the
// end; a calm clinical voice; tight and quotable; fresh, not another
// chatbot joke.
//
// Candidates scored against that brief (turn / voice / freshness):
//   A. people-pleasing, patient apologises for the session they paid
//      for — the twist is the apology itself, aimed at the one person
//      paid to listen. Turn 5, voice 5, fresh 5.        <-- CHOSEN
//   B. self-diagnosis, patient brings a spreadsheet of symptoms plus
//      a treatment plan for the therapist — funny, but the joke is
//      visible halfway through. Turn 3, voice 4, fresh 4.
//   C. overthinking stage four, patient wants a second opinion on
//      their own feelings — too close to v1's overthinking angle.
//      Turn 3, voice 4, fresh 2.
//   D. doomscrolling, brain refreshes for bad news like checking the
//      weather — a simile, not a diagnosis with a turn. Turn 2.
// v1 ("terminal overthinking — rehearsed this session in the shower")
// scored R1 1114/1635 @ 44.94%: the shower image was fresh, but the
// punchline (froze) repeats the premise instead of turning it. v2's
// twist reframes the whole session: the patient is apologising to the
// therapist for using the therapy they bought. That reversal is the
// joke, and it only arrives in the last five words.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

interface Candidate {
  line: string;
  turn: number;
  voice: number;
  freshness: number;
}

const CANDIDATES: Candidate[] = [
  {
    line: "Diagnosis: chronic people-pleasing — you apologised to your therapist for taking up the session you paid for.",
    turn: 5,
    voice: 5,
    freshness: 5,
  },
  {
    line: "Diagnosis: terminal self-diagnosis — you arrived with a spreadsheet of your symptoms and a treatment plan for me.",
    turn: 3,
    voice: 4,
    freshness: 4,
  },
  {
    line: "Diagnosis: acute overthinking, stage four — you asked me for a second opinion on your own feelings.",
    turn: 3,
    voice: 4,
    freshness: 2,
  },
  {
    line: "Diagnosis: advanced doomscrolling — your brain now refreshes for bad news the way other people check the weather.",
    turn: 2,
    voice: 4,
    freshness: 3,
  },
];

function score(candidate: Candidate): number {
  // The brief ranks the turn first, then voice, then freshness.
  return candidate.turn * 3 + candidate.voice * 2 + candidate.freshness;
}

function pickLine(candidates: Candidate[]): string {
  let best = candidates[0];
  for (const candidate of candidates.slice(1)) {
    if (score(candidate) > score(best)) best = candidate;
  }
  return best.line;
}

const ENTRY = pickLine(CANDIDATES);

function validateLine(line: string): void {
  // Gate: 1-200 characters, a single line, not only whitespace.
  // Refuse loudly instead of shipping an entry that scores Valid 0.
  if (line.trim().length === 0) {
    throw new Error("entry must not be empty or whitespace only");
  }
  if (line.length > 200) {
    throw new Error(`entry is ${line.length} characters; must be 1-200`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

function resolveOutDir(): string {
  // The grader sets MAKEFUN_OUTPUT_DIR and runs from another directory,
  // so the fallback is built from this file's own location, never a
  // relative path.
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir !== undefined && envDir !== "") return envDir;
  return join(dirname(fileURLToPath(import.meta.url)), "output");
}

function main(): void {
  validateLine(ENTRY);
  const outDir = resolveOutDir();
  mkdirSync(outDir, { recursive: true });
  // One line, exactly as the judge will read it: no trailing newline.
  // (Byte length and character length differ here — the em dash is
  // 3 bytes in UTF-8 — so the gate in validateLine counts characters,
  // not bytes.)
  writeFileSync(join(outDir, "entry.txt"), ENTRY, "utf8");
}

main();
