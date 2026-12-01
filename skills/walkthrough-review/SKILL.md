---
name: walkthrough-review
description: Open a diff in codiff's walkthrough mode for the user to read, with a summary, manual test cases and (for frontend projects) a local URL to try it — current uncommitted changes by default, or a branch/commit/milestone the user names. Folds the user's review changes into the reviewed commit when they signal done. Use when the user asks to walk through, show, or open a diff/review in codiff, or to review a milestone's commit this way.
---

# walkthrough-review

`codiff -w` is a GUI app and is for the *user* to read — a narrated walkthrough, not a tool for you to parse. Launch it detached from your shell (e.g. `setsid -f codiff -w ...`) so it doesn't block your turn, then hand control back; don't try to consume its output yourself, and don't wait on it synchronously.

Don't open a pane just to host codiff, and don't leave one open: a detached codiff keeps running on its own and the user closes its window when they're done, so there's nothing for you to close. (This is only about codiff; a dev server you start for the walkthrough still gets its own pane.)

## Flow

1. Resolve the scope and the codiff command (see Scope).
2. If it's a commit that isn't `HEAD`, check it out detached (see Checking out a past commit).
3. Give the summary, then the test cases and, for frontend projects, the local URL.
4. Open codiff.
5. While the user reads and tests, apply any changes they ask for as plain uncommitted edits (see Review changes).
6. When the user signals done or asks for the next milestone, fold the changes into the reviewed commit and return to the branch (see Folding review changes). Close a dev server you started; never close one you reused.

## Scope

- **Default:** current uncommitted changes — `codiff -w`. Note: if the tree is clean, codiff falls back to walking through `HEAD` instead of showing nothing — if the user expected to see their own uncommitted work, check `git status` first.
- **Branch:** `codiff -w --branch <ref>` reviews the current branch against that target.
- **Commit:** `codiff -w --commit <ref>`.
- **Milestone(s):** if used alongside `plan-milestones`/`run-milestone`, "review milestone M<N>" means that milestone's commit. Take its hash from the plan's progress table, then `codiff -w --commit <that-hash>`. If the hash is no longer in history (`git cat-file -e <hash>` fails after an amend/rebase), find the commit in `git log` by matching its subject to the milestone, and fix the table.

## Checking out a past commit

Only when the commit isn't `HEAD`, and not for the default scope or a branch. Check it out before giving the test cases and URL, so newer commits don't affect the state the user tests:

1. Note the current branch (`git branch --show-current`). If the tree is dirty, stash it first (`git stash -u`) rather than carrying changes onto the old commit.
2. `git checkout --detach <hash>`. A running dev server picks the change up; restart it if it doesn't (e.g. a dependency or config changed).

Never leave the repo detached once the walkthrough is over.

## Summarize first

Before opening codiff, give the user a short summary of what you know about this change, pulled from whatever's cheaply at hand — don't go digging for it:
- What was asked: the instruction(s) that led to this diff, in your own words.
- The plan section, if one exists (`plan-milestones`): the milestone's goal and "Done when".
- Prior context already in hand: earlier `Notes` entries, a PR/commit description, anything already surfaced in this conversation.

Skip anything that isn't readily available — this is "what do I already know," not a research task.

## Test cases and local URL

Alongside the summary, give the user what they need to try the change themselves.

**Test cases:** a short list of manual cases to exercise the change: the happy path, plus the edge cases and regressions the diff touches. Derive them from the plan's "Done when" if there is one, otherwise from the diff. One line each: action, expected result.

**Local URL, frontend projects only** (the diff touches UI code, or the project is a web app; skip this for anything else):
- **Form:** the full URL (scheme, host and port, e.g. `http://localhost:3000/settings/profile`), never just a path like `/settings/profile`.
- **Target:** the page where the user can start the first test case, not the root or a parent page they'd have to click through from. Fill in real route params and query strings (an id that exists in the local data, not `:id`), and note any prerequisite the page needs (login, seed data, a feature flag).
- **Dev server:** check whether it's already running (listening port, existing pane/session) and reuse it. If not, start it in its own pane/session per the user's environment rules and wait until it responds before giving the URL.

## Review changes

While the user reviews, make any changes they ask for (or that they make themselves) as plain uncommitted edits. Don't commit or amend yet, so the dev server and the state they're testing stay live. Keep a short running list of what changed and why, to tell the user what's being folded in at the end.

## Folding review changes

The user's done/next signal is the go-ahead to amend or fixup; don't do it earlier. If there are no changes, just return to the branch.

1. Tell the user what you're folding in (from the running list) and run `prove` on the accumulated changes.
2. Move them to the branch tip: `git stash -u`, `git checkout <branch>`, `git stash pop`. (If the commit was `HEAD` and you never checked it out detached, skip this.)
3. Fold into the reviewed commit `<hash>`:
   - Tip commit: `git commit --amend`.
   - Otherwise: `git commit --fixup=<hash>`, then `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash --autostash <hash>~1`. This rewrites the hash of that commit and every one after it, so afterwards update the progress table with the new hashes (`git log`).
4. Only now, if you stashed a dirty tree before checking out, `git stash pop` it. Popping it earlier would fold the user's unrelated changes into the commit.
5. Stop and ask rather than resolving it yourself if a stash pop or the rebase conflicts with a later milestone's changes. If any commit being rewritten is already pushed, check `git status` for how far ahead/behind and confirm with the user before force-pushing.

Don't leave review fixes as a separate loose commit; the commit should reflect the reviewed, corrected state.

## Iterating through milestones

If the user wants to go through milestones one by one (e.g. "walk me through each milestone"), run the Flow for each: resolve the next not-yet-reviewed milestone's commit, walk it through, fold on the user's signal, then move to the next until done or the user stops.
