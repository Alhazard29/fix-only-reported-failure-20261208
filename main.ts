// One Sentence That Fixes Coding Agents — entry program (v1).
// Writes a single system-prompt line (<=200 chars) to /output/entry.txt.
// Node 22 stdlib only. Never chmod/chown the output directory itself:
// only mkdir/write/copy inside it, and chmod 0644 only the file we create.
import { mkdirSync, writeFileSync, readFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

process.umask(0o022);

const LINE =
  "Fix only the reported failure; every extra change is a regression you have not tested yet.";

function isOneSentence(text: string): boolean {
  const trimmed = text.trim();
  // One sentence: exactly one sentence terminator (. ! ?), at the end,
  // and a single line — a system-prompt line must not wrap.
  const terminators = (trimmed.match(/[.!?]/g) ?? []).length;
  return (
    terminators === 1 &&
    /[.!?]$/.test(trimmed) &&
    !trimmed.includes("\n")
  );
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });

  const chars = [...LINE].length;
  if (chars < 1 || chars > 200) {
    throw new Error(`entry must be 1-200 characters, got ${chars}`);
  }
  if (LINE.trim() !== LINE || LINE.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (!isOneSentence(LINE)) {
    throw new Error("entry must be exactly one sentence on one line");
  }
  if (LINE.includes("\n")) {
    throw new Error("entry must be a single line");
  }

  const target = join(outDir, "entry.txt");
  writeFileSync(target, LINE, { encoding: "utf8", mode: 0o644 });
  chmodSync(target, 0o644);

  // Read-back assert: what the grader will read must be exactly the line.
  const back = readFileSync(target, "utf8");
  if (back !== LINE) {
    throw new Error("read-back mismatch: entry.txt does not match the line");
  }
  const backChars = [...back].length;
  if (backChars < 1 || backChars > 200) {
    throw new Error(`read-back length out of gate: ${backChars}`);
  }
}

main();
