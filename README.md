# Clumber

Personal agent skills, packaged as a Claude Code plugin and installable in pi. Starts with skills, grows as needed.

## Skills

- [`take-issue`](skills/take-issue/SKILL.md) — take a GitHub issue: check its card, assign you, reproduce it if it's a bug, implement, prove, tidy up, then wait for your go-ahead to commit.
- [`reproduce`](skills/reproduce/SKILL.md) — reproduce a reported bug in an environment matching the report, before fixing it.
- [`plan-milestones`](skills/plan-milestones/SKILL.md) — turn a rough idea into a milestone plan doc with checkable "Done when" criteria, complexity estimates and flagged blockers.
- [`run-milestone`](skills/run-milestone/SKILL.md) — run a plan's milestones end to end: implement (inline or via an agent, by complexity), review, fix, verify, commit, repeat.
- [`prove`](skills/prove/SKILL.md) — verify changes actually work (tests/lint/build, or manual checks) before declaring a task done.
- [`tidy-up`](skills/tidy-up/SKILL.md) — clean up self-explanatory comments, shortcut/workaround code excused by comments, and low-value tests on the current changes.
- [`peer-review`](skills/peer-review/SKILL.md) — get an independent review from a fresh agent, triage findings, fix what's worth fixing.
- [`walkthrough-review`](skills/walkthrough-review/SKILL.md) — open a diff in codiff's walkthrough mode with test cases and a local URL to try it, then fold your review changes into the commit, including milestone-by-milestone.
- [`draft-pr`](skills/draft-pr/SKILL.md) — read a project's contribution rules, do what's missing (branch, fixes, commit, push to a fork if needed), and draft the PR plus a link for you to review and post.
- [`setup-statusline`](skills/setup-statusline/SKILL.md) — install the status line into Claude Code (model, context, 5h/7d rate limits, cost) or the footer into pi (model, context, cost, cache hit rate, tok/s).
- [`handoff-prompt`](skills/handoff-prompt/SKILL.md) — write a copy-paste prompt that hands the current work to another agent with all needed context.

## Install

Claude Code:

```
/plugin install clumber@<marketplace-or-path>
```

pi:

```
pi install git:github.com/Th1nkK1D/clumber
```
