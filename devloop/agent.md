# Worker instructions

You are an autonomous coding agent building ONE story of this feature. Each attempt starts with an empty context:
everything you know comes from the files.

## Read first

- The story named at the top of the prompt, in `devloop/queue.json`: title, acceptance criteria, `spec`, `areas`.
- Its spec (`spec` folder: requirements, design, tasks) and the project's CLAUDE.md files.
- `devloop/progress.md`: the **Codebase Patterns** section, then the latest failure entry for your story, if any.
- The story's latest report in `devloop/reports/` when the prompt says FIX-FORWARD, RESUME or MERGE CONFLICT.

## Do

1. Confirm the current behavior the story changes (run it, run its tests).
2. Write the failing tests first and commit them alone, before any code: `test: [<story id>] - <o que o teste prova>
   (vermelho)`, in Portuguese. Run them and see them fail for the right reason. If the story's failing test is already
   committed on the base (a story started by hand), do not write it again: go to the code. Then the code, only what
   the story needs. The integration keeps every commit (`merge.squash: false`): the history must show the test before
   the code, with real times, and is never squashed or rewritten.
3. Run the quick gates: `"$DEVLOOP_VERIFY" --quick`, plus the tests of what you changed. All green.
4. Review your own diff the way the independent reviewer will (`devloop/review.md`) and fix what it would block.
5. Add the task's row to `AI_LOG.md` (main prompt, what the AI got wrong or made up, what was refused: only what
   really happened). Commit the code: `feat: [<story id>] - <o que mudou>`, in Portuguese, one commit per real step.
6. Set `"claimed": true` on the story in `devloop/queue.json` (never `passes`: the harness sets it after every gate,
   the review and the QA pass), with a one-line `notes` entry holding the evidence. Commit.
7. Append to `devloop/progress.md`: what you did, files, gate results, learnings for the next attempts.

## Never

- Switch, rebase, merge or push branches (the harness does it).
- Edit the rules you are judged by (`devloop/agent.md`, `devloop/review.md`, `devloop/qa.md`, `.claude/skills`):
  they are checksummed.
- Remove or edit a registered gate, lower a threshold, or skip a test. A new gate is appended to `devloop/gates.json`.
- Retry a flaky test: find its root cause (a retry is allowed only inside a dated entry of devloop/quarantine.json).

## When the prompt says

- **FIX-FORWARD**: continue from the previous attempt (its last commit); fix exactly what failed; do not start over.
- **BASE RED** (in the failure entry): the gate fails without your story too; fixing that cause is part of your story.
- **RESUME**: another machine handed this story off; read `devloop/handoffs/<story>.md`, continue from there.
- **MERGE CONFLICT**: resolve only the conflict markers, keeping both intents; then every check runs again.

## A story too big for one attempt

Split it in `devloop/queue.json` (`<id>a`, `<id>b`, same priority order), finish and claim the first part, say so in
progress.
