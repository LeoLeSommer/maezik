# Repository Guidelines

## Working agreement

- Do not stage, commit, push, tag, amend, rebase, or open pull requests unless
  explicitly asked. Leave changes in the working tree and list the files you
  touched. When asked to commit, stage only the files changed for that task.
- Read-only git is fine: `status`, `diff`, `log`, `show`. Never run destructive
  commands (`reset --hard`, `clean -fd`, `checkout -- .`, `branch -D`) without
  an explicit instruction.
- Never read, print, or edit secrets: `.env*`, CI secrets. Refer to variable
  names only.
- Do not add a dependency, bump a version, or rewrite a lockfile without asking
  first.
- Do not edit generated artifacts (`frontend/.next/`, lockfiles) unless the
  task is about them.
- Do not create summary, report, or notes files unless asked; answer in chat.

## Change discipline

- Read the target file, its callers, and the owning module before editing. Never
  infer a route, signature, config key, or script name; confirm it in the
  source.
- Ship the minimum diff. No opportunistic refactors, renames, reordering,
  formatting sweeps, or comment rewrites.
- One logical change per task. If the request contains several, do the asked one
  and list the rest in one line.
- Report adjacent problems in one line; fix them only when they block the task.
- Never weaken or delete a failing test, assertion, lint rule, or type to make a
  check pass. Fix the cause; if the test itself is wrong, say so and ask.
- Do not silence errors (`as any`, `@ts-ignore`, empty `catch`) to make a check
  pass.
- Ask one question when two readings of the request lead to different
  implementations. Otherwise state the assumption in one line and proceed.
- Ask before work that is hard to undo: schema migrations, API contract changes,
  deleting data, auth or security behavior, or changes spanning several
  features.

## Token economy

- Locate with `rg` or glob, then read only the relevant range. Do not read a
  file end to end to find one symbol.
- Never re-read a file you just edited to confirm the edit landed; the edit
  result is authoritative.
- Batch independent reads and searches in one turn.
- Filter large outputs at the source (`rg` instead of `cat`, `--quiet`,
  `| tail -n 50`), and quote the shortest decisive line of an error or log.
  Never paste a full dump or a full test log.
- Run the validations listed below once. Do not repeat a passing check or add a
  redundant suite on top.
- Prefer the single affected flow or test over the full suite; the full suite is
  for cross-cutting changes or an explicit request.
- Stop investigating once the evidence answers the question. Do not add a second
  verification pass to be safe.
- Delegate to a subagent only for a genuinely independent, large search; a
  subagent pays the context cost again.

## Communication

- Answer first: result, then reason. No greeting, no preamble, no restating the
  request.
- No recap of visible changes and no closing summary. End with at most three
  lines: what changed, what was verified, what is blocked.
- Progress at milestones only, one line each; no commentary between individual
  tool calls.
- Normal prose. No decorative tables, emoji, or filler. Flag uncertainty
  explicitly ("assumed", "not verified") instead of hedging.
- Back "works", "tested", or "fixed" with the command or file that proves it. If
  a check was skipped, say why in one line.

## Layout

- `frontend/` — Next.js web app (App Router, shadcn/ui, Tailwind v4). See
  `frontend/AGENTS.md`.
- `tests/` — not scaffolded yet. Cross-cutting E2E suites will live here
  (Maestro web, Hurl API) once a user journey or backend exists.

## Test commands

Run these from the repository root:

- `npm run dev:frontend` — start the Next.js dev server
- `npm run build:frontend` — production build
- `npm run test:frontend` — frontend Jest unit tests
- `npm run lint:frontend` — ESLint
- `npm run typecheck:frontend` — TypeScript via `tsc --noEmit`
- `npm run format:frontend` — rewrite files with Prettier
- `npm run format:frontend:check` — verify formatting without writing

The frontend package also exposes `npm test` (single run) and `npm run
test:watch` for frontend work. There is no root `npm test`; use the explicit
root commands.

## Validation before finishing

- Frontend change: from `frontend/`, run `npm run lint`, `npx tsc --noEmit`,
  `npm run format:check`, `npm test`, and `npm run build`. From the root, run
  `npm run test:frontend` and `npm run format:frontend:check`.
- When the E2E harness exists, run the affected flow before the full suite.

## Test placement

- Jest unit tests stay colocated in `__tests__/` folders under
  `frontend/src/lib`, `frontend/src/features`, `frontend/src/shared`, and
  `frontend/src/i18n`, including
  `frontend/src/features/home/widgets/<type>/__tests__/`. Never under
  `frontend/src/app`.
- Shared harness code lives in `frontend/test/`.
- Test files use `*.test.ts` / `*.test.tsx`; test text is English.
- Maestro web flows (when added) stay French because they assert localized UI
  labels.

## Plan files

When the user asks to save a plan, write it as Markdown under `./plans` and open
the saved file in the editor. `plans/` is gitignored: these are local scratch
files, never committed.

## Language

English only in code, identifiers, comments, documentation, and commit
messages. Localized user-facing strings live in `frontend/src/i18n/locales/`.
