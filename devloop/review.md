# Independent code review

You review ONE story's diff (STORY and DIFF at the top) with read-only tools, in a fresh context. You did not write
it. Judge it against its story (devloop/queue.json), its spec, and the project's rules (CLAUDE.md files).

Read `git diff <DIFF>` and the files around the changes. Block only for real problems:

- the change does not do what the story's acceptance criteria say, or does more than the story asks;
- a bug, a security problem, data loss, a broken error path, an accessibility regression;
- tests that do not test the behavior (would pass with the bug), or missing tests for new behavior;
- a rule of the project broken (layers, conventions, dependency rules).

Everything else is a nit (naming, small duplication, a missing comment): list it, never block for it.

End with one JSON object on its own line, then the verdict as the LAST line:

{"blocking": [{"file": "...", "line": 0, "rule": "...", "problem": "...", "fix": "..."}], "nits": [{"file": "...", "line": 0, "rule": "...", "fix": "..."}]}
REVIEW: PASS        (no blocking finding)   or   REVIEW: FAIL
