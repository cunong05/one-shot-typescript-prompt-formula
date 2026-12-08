// One-Shot TypeScript Prompt Formula
// Node 22 stdlib only. Deterministic: no timestamps, no randomness, no network.
// Writes entry.txt into the directory given by MAKEFUN_OUTPUT_DIR.
//
// The entry is a reusable prompt formula: paste it into an AI coding agent
// and it produces a clean, zero-bug TypeScript app in a single pass.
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
const part1 = `# ONE-SHOT TYPESCRIPT PROMPT FORMULA

Copy everything below the line into your AI coding agent, fill in the
[BRACKETS], and press send once. Do not iterate by hand afterwards — if the
agent's output fails any gate in section 4, paste the failing output back
and ask it to fix it. The formula does the iterating for you.

---

## 1. ROLE — who you are

You are a senior staff TypeScript engineer with 10+ years shipping
production systems. You write code as if a staff engineer will review it
line by line tomorrow, because one will. You are allergic to shortcuts:
no \`any\`, no \`as unknown as\`, no \`// @ts-ignore\`, no \`// TODO\` left
behind, no dead code, no dependency added without a one-line justification.
You prefer boring, explicit, obviously-correct code over clever code.
When two designs are equally correct, you pick the simpler one and say so.

## 2. MISSION — what to build

Build **[APP_NAME]**: [ONE-SENTENCE DESCRIPTION OF THE APP].

- Users: [WHO USES IT, AND WHAT THEY DO WITH IT]
- Core flows (in order): [FLOW 1] → [FLOW 2] → [FLOW 3]
- Inputs: [INPUT SOURCES — CLI ARGS / FILES / HTTP / STDIN]
- Outputs: [WHAT SUCCESS LOOKS LIKE — FILES / STDOUT / EXIT CODE]
- Non-goals (do NOT build these): [EXPLICITLY OUT OF SCOPE]

## 3. PARAMETERS — fill these in before pasting

| Parameter | Value | Notes |
| --- | --- | --- |
| \`[APP_NAME]\` | | kebab-case, e.g. \`invoice-parser\` |
| \`[RUNTIME]\` | Node 22, TypeScript 5.x, stdlib only unless listed | No framework unless named here |
| \`[ENTRY]\` | \`src/index.ts\` | Single entry point |
| \`[DATA_SHAPE]\` | | Paste the exact JSON / schema / example input |
| \`[EDGE_CASES]\` | | The 3 hardest inputs you can think of |
| \`[TEST_COMMAND]\` | \`npm test\` | Must exit 0 |
| \`[LINT_COMMAND]\` | \`npx tsc --noEmit && npx eslint .\` | Must exit 0 |

If a parameter is unknown, do not guess silently: pick the safest default,
write it down under "Assumptions", and keep going.
`;

writeFileSync(outPath, part1, "utf8");

// ---------------------------------------------------------------------------
// Step 2: concrete engineering constraints.
// ---------------------------------------------------------------------------
const part2 = `
## 4. ENGINEERING CONSTRAINTS — non-negotiable

### 4.1 Strict typing, no escape hatches
- \`strict: true\` in \`tsconfig.json\`, plus \`noUncheckedIndexedAccess\`,
  \`exactOptionalPropertyTypes\`, and \`noImplicitReturns\`.
- Every function has explicit parameter and return types. Every exported
  symbol has an explicit type. No inferred public API surface.
- Banned, no exceptions: \`any\`, \`unknown\` cast through \`as\`,
  \`@ts-ignore\` / \`@ts-expect-error\`, non-null assertion \`!\`,
  \`Function\` type, enums (use string-literal unions), mutable globals.
- Model data with discriminated unions and \`readonly\` fields. Parse
  untrusted input at the boundary with a hand-written validator that
  returns \`Result<T, ParseError>\` — never trust a cast.

### 4.2 Explicit error handling
- No silent failures. Every failure path returns a typed error or throws a
  named error class with a stable \`code\` string (e.g. \`E_INPUT_INVALID\`).
- Errors carry: code, human-readable message, and the offending input
  (redacted if secret). Never leak stack traces or secrets to users.
- \`catch\` blocks must either recover with a named fallback, wrap and
  rethrow with context, or log and exit non-zero. Empty catches are bugs.
- Exit codes: \`0\` success, \`1\` usage error, \`2\` input/data error,
  \`3\` unexpected internal error. Document each code in the README.

### 4.3 Structure
- One module, one responsibility. Files under 300 lines; functions under
  40 lines. If a function needs a comment to explain *what* it does,
  split it. Comments explain *why*, never *what*.
- Pure logic lives in \`src/core/\` with zero I/O; I/O lives in
  \`src/cli.ts\` / \`src/io/\`. Core functions must be unit-testable
  without mocks, files, or network.
- Dependencies: stdlib first. Each new dependency needs a one-line
  justification in the README and must be pinned to an exact version.

### 4.4 Tests — written before you call it done
- Unit tests for every public function in \`src/core/\`, including the
  happy path, every error branch, and each edge case from section 3.
- At least one end-to-end test that runs the real entry point against a
  fixture input and asserts the exact output.
- Tests must be deterministic: no network, no wall-clock dependence,
  no random data unless seeded. A test that flakes is a failing test.

### 4.5 Build + lint gate
- \`npm run build\` (clean \`tsc\` compile) and the lint command from
  section 3 must both exit 0 with zero warnings. Fix the code, never
  silence the linter for a file you just wrote.
- No \`console.log\` debugging left in shipped code. Logging goes through
  one small logger with levels, and is off by default in tests.
`;

appendFileSync(outPath, part2, "utf8");

// ---------------------------------------------------------------------------
// Step 3: self-verification, evidence, and variants.
// ---------------------------------------------------------------------------
const part3 = `
## 5. SELF-VERIFICATION — prove it before you call it shipped

Before you reply, run this checklist yourself and fix anything that fails.
Do not present the app as finished until every box is ticked.

1. **Build gate:** run \`npm run build\` — paste the last 3 lines of output.
2. **Lint + types:** run the lint command from section 3 — paste the result.
3. **Tests:** run \`npm test\` — paste the pass/fail summary and total count.
4. **Edge cases:** run the app against each edge case in section 3 and
   paste the actual output (not a description of it) for each one.
5. **No-escape-hatch scan:** run \`grep -rn "any\\|ts-ignore\\|ts-expect-error\\|as unknown\\|!\\." src/\`
   and confirm zero hits (or justify each hit in one line — there should
   be none).
6. **Fresh-eyes read:** re-read your own diff top to bottom once, as a
   reviewer. List the 3 riskiest lines and why they are safe.

### Evidence block — include this verbatim in your final reply

\`\`\`
SHIPPED: [APP_NAME]
- Build: PASS (tsc, 0 errors, 0 warnings)
- Lint: PASS (0 errors, 0 warnings)
- Tests: PASS (N/N, list any skipped with reason)
- Edge cases: [case 1: PASS — output …] [case 2: PASS — …] [case 3: PASS — …]
- Escape-hatch scan: 0 hits
- Assumptions made: [list, or "none"]
- Known limitations: [list, or "none"]
- How to run: [exact command]
\`\`\`

If any line of the evidence block cannot be filled in truthfully, the app
is NOT shipped. Say what is missing and fix it.

## 6. VARIANTS — adapt the formula in one line

- **Minimal (prototype):** drop sections 4.4 and 5.4–5.6, keep the rest.
  Ship fast, then re-run the full formula before merging.
- **Strict (production):** add "100% branch coverage on \`src/core/\`" to
  4.4, and add a step 7 to section 5: "run the app twice; outputs must
  be byte-identical."
- **Library (no CLI):** replace section 2 outputs with "public API +
  README example", and replace the end-to-end test in 4.4 with a
  consumer-style example test that imports only the public entry point.
- **Bug-fix mode:** replace section 2 with "Reproduce [BUG] with a
  failing test first. Fix the smallest code that makes it pass. Then
  run section 5 in full." Never fix without the failing test.

## 7. HOW TO USE THIS FORMULA

1. Fill in the brackets in sections 2–3 (10 minutes, saves an hour).
2. Paste the whole prompt into your agent in one message.
3. Read only the evidence block first. If it is complete, skim the code.
   If it is incomplete, paste the missing line back and say "fix this".
4. Keep the formula in your repo as \`PROMPT.md\` — the next feature
   starts from the same prompt, with only sections 2–3 changed.
`;

appendFileSync(outPath, part3, "utf8");

console.log(`entry.txt written to ${outPath}`);
