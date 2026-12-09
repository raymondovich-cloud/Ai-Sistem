---
name: documentation-maintenance
description: Maintain AI System's current README status, architecture/audit documents, version labels, and dated project history.
version: 1.0.0
---

# Skill: Documentation Maintenance

## When to use

Use when changing or creating project documentation, architecture, product scope, technical status, setup, dependencies, operational procedures, release information, or implementation findings.

## Documentation hierarchy

- `AGENTS.md`: mandatory repository-wide agent instructions.
- `docs/agent.md`: detailed workflow, conventions, and documentation policy.
- `docs/agent-skill/*.md`: task-specific procedures.
- `docs/ai-system/architecture.md`: product boundaries and current/target architecture, with a clear distinction between implemented and planned.
- `docs/ai-system/audit-findings.md`: evidence-based implementation state, limitations, and open blockers.
- `README.md`: concise current status, product version state, documentation version, latest significant update, and links. It is not a chronological changelog.
- `docs/history/`: dated significant milestones and superseded historical records.

## Required update workflow

1. Inspect the code and existing documentation relevant to the change.
2. Identify which claims about current implementation, architecture, version, or project status actually changed.
3. Update the authoritative detailed document first.
4. Update `docs/ai-system/audit-findings.md` if implementation facts or blockers changed.
5. Update the root README's current status and latest-update section. Replace the previous latest-update entry; do not append a running activity list.
6. Add a dated entry under `docs/history/` for a significant milestone, release, architecture change, or meaningful status transition. Do not create a history entry for every trivial edit.
7. Update agent instructions or relevant skills if the process itself changed.
8. Verify internal links, paths, dates, version labels, and consistency across documents.
9. Review the diff for unsupported claims and stale current-status statements.

## README rules

The README must answer quickly:

- What is this project?
- What is the current product/release version, or why has none been assigned?
- What is the current implementation/deployment status?
- What is implemented now?
- What is the latest significant update?
- Where is the detailed documentation?

The «Последнее обновление» block is a single current snapshot. Replace its contents on the next significant update. Keep the historical record in `docs/history/`.

Do not put a long task-by-task log, superseded metrics, or old project statuses in README.

## Versioning rules

- Keep product/software release version separate from documentation-system version.
- Do not invent a product release version before a release process and actual release exist.
- Documentation-system version tracks the documentation structure/policy, not application functionality.
- Do not increment a product version for documentation-only changes.
- Use SemVer for product releases only when a release process is approved and the version is actually tagged/published.
- Record dates, commit SHAs, PR numbers, CI run IDs, and deployment results only when verified.

## Accuracy rules

- Label functionality as implemented, partial, experimental, planned, blocked, or not implemented.
- Do not turn roadmap statements into claims about current functionality.
- Do not claim a deployment, domain, DNS, or HTTPS state based only on a repository commit.
- Do not claim tests were run unless they were actually executed.
- Keep secrets, credentials, private URLs, and personal data out of documentation.

## Review checklist

- [ ] README current status matches the code and primary documents.
- [ ] Product version is not confused with documentation version.
- [ ] Latest-update block describes the newest significant milestone only.
- [ ] History contains dated, meaningful milestones rather than daily activity.
- [ ] Architecture and audit findings are evidence-based.
- [ ] Old statuses are not presented as current.
- [ ] All relative links and referenced paths resolve.
- [ ] Verification claims are accurate.
