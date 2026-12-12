## Rescue attempt

This story is one red away from being parked for a person. You get one attempt with a single job: make the latest
failure pass, the right way.

1. Read the latest report for this story (path above) and its last entry in the progress file. Find the exact gate,
   review finding or QA check that failed, and its message. If several failed, all of them are the job.
2. Fix the cause in the story's code or tests, the way the project's instructions ask. A missing test means writing
   that test so it checks the behavior; a failing QA check means the screen must do what the check expected; a flaky
   test means removing the cause of the flake (timing, shared state, order), never retrying it or loosening it.
3. Change nothing else. No refactor, no new scope, no "while I am here".
4. Never weaken a gate. You may not edit the gates file, the gate runner, the devloop config or quarantine, lint
   rules, coverage or mutation thresholds, or guard tests (the list is above): the harness rejects such a change
   before any gate runs, and the story parks. Do not add `.skip`, `.only`, `.todo`, `eslint-disable`, `@ts-ignore`,
   `@ts-expect-error` or a lower threshold anywhere to get green.
5. If the failure cannot be fixed inside the story (the spec contradicts itself, the backend lacks something, a gate
   is wrong), do not work around it: write why in the progress file, commit what you have, and leave "claimed" false.
   A person decides.
6. Run the quick checks your instructions ask for, commit, and set "claimed": true.
