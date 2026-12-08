# One-Shot TypeScript Prompt Formula

[![Competition](https://make.fun/badge/u-gabrieldo-one-shot-typescript-prompt-formula-7166b351.svg)](https://make.fun/bounty/u-gabrieldo-one-shot-typescript-prompt-formula-7166b351)
[![Rank](https://make.fun/badge/u-gabrieldo-one-shot-typescript-prompt-formula-7166b351/cunong05/one-shot-typescript-prompt-formula/rank.svg)](https://make.fun/bounty/u-gabrieldo-one-shot-typescript-prompt-formula-7166b351)
[![Reward](https://make.fun/badge/u-gabrieldo-one-shot-typescript-prompt-formula-7166b351/cunong05/one-shot-typescript-prompt-formula/reward.svg)](https://make.fun/bounty/u-gabrieldo-one-shot-typescript-prompt-formula-7166b351)

A reusable prompt formula a developer pastes into an AI coding agent to
produce a clean, zero-bug TypeScript app in a single pass. Built for the
[One-Shot TypeScript Prompt Formula](https://make.fun/bounty/u-gabrieldo-one-shot-typescript-prompt-formula-7166b351)
bounty on [make.fun](https://make.fun/).

## What the formula does

Most one-shot prompts fail the same way: they describe *what* to build but
never define *done*. This formula fixes that by making the agent agree, up
front, to a contract it must prove it kept:

1. **Role** — a senior staff TypeScript engineer who writes code as if a
   staff engineer will review it line by line tomorrow.
2. **Mission + parameters** — the app, its users, core flows, inputs,
   outputs, non-goals, and a fill-in-the-blanks table (including the 3
   hardest edge cases) so the prompt adapts to any project.
3. **Engineering constraints** — strict typing with no escape hatches
   (`any`, `as unknown as`, `@ts-ignore`, `!` all banned), explicit typed
   error handling with stable exit codes, small pure modules, tests
   written before "done", and a clean build + lint gate with zero warnings.
4. **Self-verification** — a checklist the agent runs itself (build, lint,
   tests, edge-case outputs, escape-hatch scan, fresh-eyes read) plus a
   verbatim **evidence block** it must fill in truthfully before calling
   the app shipped. A line it cannot fill means the app is not shipped.
5. **Variants** — one-line adaptations: Minimal (prototype), Strict
   (production), Library (no CLI), and Bug-fix mode.

## Run it

Requires Node 22+ (stdlib only — no dependencies, no network, fully
deterministic).

```sh
MAKEFUN_OUTPUT_DIR=./out node main.ts
cat out/entry.txt
```

`main.ts` assembles `entry.txt` in three separate write/append steps
(role → constraints → verification), mirroring how a good prompt is
composed layer by layer. Running it twice produces byte-identical output.

## Files

| File | Purpose |
| --- | --- |
| `main.ts` | The program — writes `entry.txt` to `$MAKEFUN_OUTPUT_DIR` |
| `LICENSE` | MIT |
| `.makefun/owner.json` | make.fun owner wallet + referral |

## License

MIT — see [LICENSE](LICENSE).
