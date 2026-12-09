# 2026-12-09 — Automated repository quality checks

## Change

Added a GitHub Actions workflow for the public AI-SISTEM repository.

The workflow runs five independent checks on pushes to `main` and pull requests targeting `main`:

1. Production HTML structure.
2. Internal links and local assets.
3. CSS syntax balance.
4. Required repository files and custom-domain marker.
5. Basic pattern-based secret scan.

A sixth pull-request gate waits for all five checks and confirms that the pull request targets `main`.

## Implementation

- `.github/workflows/quality-checks.yml` — workflow triggers, jobs, permissions, and PR gate.
- `.github/scripts/check_site.py` — dependency-free checks implemented with Python standard library.
- `docs/agent-skill/automated-checks.md` — scope, local commands, and limitations.

The checks do not add dependencies to the public website and do not modify GitHub Pages publishing settings, DNS, secrets, or branch protection.

## Verification status

The workflow and checker are committed to the repository. Their first GitHub Actions execution must be inspected separately; adding the workflow does not itself prove that all checks pass. The CSS check is a delimiter/string/comment guard rather than a full CSS parser, and the secret scan is pattern-based.
