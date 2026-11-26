import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const ENTRY =
  "chore: ship the Friday deploy — CI is green-ish, tests are a suggestion, and rollback is a myth";

// Gate: /output/entry.txt must be UTF-8 text of 1 to 159 characters, not only white space.
if (ENTRY.length < 1 || ENTRY.length > 159 || ENTRY.trim().length === 0) {
  throw new Error(`entry fails gate: ${ENTRY.length} chars`);
}
// Fail fast: the entry must be exactly one line — a commit message, not a paragraph.
if (ENTRY.includes("\n")) {
  throw new Error("entry fails gate: entry must be a single line");
}

const outDir = "/output";
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
// Empty the output directory's CONTENTS only; never remove the directory itself.
for (const name of readdirSync(outDir)) {
  rmSync(`${outDir}/${name}`, { recursive: true, force: true });
}

writeFileSync(`${outDir}/entry.txt`, ENTRY, "utf8");

// Read-back verification: the file on disk must be byte-identical to the entry.
const onDisk = readFileSync(`${outDir}/entry.txt`, "utf8");
if (onDisk !== ENTRY) {
  throw new Error("read-back mismatch: entry.txt does not match the entry");
}
const sha = createHash("sha256").update(onDisk, "utf8").digest("hex");
console.log(`wrote /output/entry.txt (${ENTRY.length} chars, sha256 ${sha})`);
