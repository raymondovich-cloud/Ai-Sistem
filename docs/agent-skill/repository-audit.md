---
name: repository-audit
description: Inspect and safely change the AI System repository, review diffs, and report verified outcomes.
version: 1.0.0
---

# Skill: Repository audit and change control

## When to use

Use this skill before any repository modification, cleanup, refactor, documentation update, or investigation of an unexpected repository state.

## Procedure

1. Confirm the repository is `raymondovich-cloud/Ai-Sistem`.
2. Confirm the active/default branch and inspect its latest commit.
3. Inspect the target files and references before changing them.
4. Check for existing documentation or conventions that supersede assumptions.
5. Define the smallest scope that satisfies the user's request.
6. Avoid unrelated formatting, renaming, cleanup, or dependency changes.
7. After editing, inspect the complete diff and changed-file list.
8. Search changed files for accidental secrets, credentials, private URLs, and unrelated content.
9. Run relevant checks and capture their actual outcomes.
10. Report exactly what changed and what was not verified.

## Safe change rules

- Do not force-push, rewrite history, or delete branches unless explicitly authorized.
- Do not create a new branch if the task and established project workflow call for working on `main`.
- Do not delete files based only on their names or apparent age.
- Do not silently overwrite an existing file; inspect it first.
- Do not treat an unavailable tool or failed request as evidence that the remote resource is broken.
- If the requested operation has destructive or external effects, stop for explicit authorization.

## Completion report

Include:

- Repository and branch.
- Files added, modified, or deleted.
- Summary of the change.
- Commit SHA or PR reference, if available.
- Checks actually performed and their results.
- Remaining risks or unverified items.
