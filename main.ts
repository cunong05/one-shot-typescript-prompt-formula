// One-Shot TypeScript Prompt Formula
// Node 22 stdlib only. Deterministic: no timestamps, no randomness, no network.
// Writes entry.txt into the directory given by MAKEFUN_OUTPUT_DIR.
//
// GATE (from the bounty kit RULES.txt): entry.txt must be UTF-8 text of
// 1 to 1000 characters. The formula below is 990 characters on purpose —
// every line has to earn its place.
//
// The entry is assembled from three separate write/append steps on purpose:
// the formula is built up in layers (role -> constraints -> verification),
// mirroring how a good prompt is composed.

import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set");
}
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");

// ---------------------------------------------------------------------------
// Step 1: role, mission, and parameters.
// ---------------------------------------------------------------------------
const part1 = `ONE-SHOT TS PROMPT - paste as-is, fill [BRACKETS].
ROLE: staff TS engineer. Ship prod-grade code in 1 pass.
BUILD [APP]: [ONE-LINE DESC]. Users:[WHO]. In:[SOURCES]. Out:[RESULT]. Not:[OUT OF SCOPE].
`;

writeFileSync(outPath, part1, "utf8");

// ---------------------------------------------------------------------------
// Step 2: concrete engineering constraints.
// ---------------------------------------------------------------------------
const part2 = `RULES: strict:true; types on all exports. BAN: any, as-casts, @ts-ignore, non-null !. Validate input at boundary -> Result<T,E>. Errors typed + coded (E_INPUT_INVALID); catch must recover, wrap+rethrow, or exit non-zero. Exit: 0 ok, 1 usage, 2 input, 3 internal.
TESTS: unit tests per public fn (happy + error branches + [3 EDGE CASES]); 1 end-to-end test, exact output; deterministic.
GATE: npm run build + [LINT] exit 0, 0 warnings. Never silence the linter.
`;

appendFileSync(outPath, part2, "utf8");

// ---------------------------------------------------------------------------
// Step 3: self-verification, evidence, and variants.
// ---------------------------------------------------------------------------
const part3 = `VERIFY: paste build, lint, tests N/N, edge outputs, grep any|ts-ignore (0 hits). EVIDENCE: SHIPPED [APP]|Build PASS|Lint PASS|Tests N/N|Edges PASS|Scan 0|Assumptions:[LIST]. Any line untrue = NOT shipped.
VARIANTS: Minimal-drop e2e. Strict: 100% core coverage, run twice identical. Library: API+README. Bugfix-failing test first.
`;

appendFileSync(outPath, part3, "utf8");

console.log(`entry.txt written to ${outPath}`);
