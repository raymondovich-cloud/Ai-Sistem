# AI-SISTEM — Agent Contract

**Document version:** 1.1.0  
**Status:** Documentation workflow established  
**Repository:** `raymondovich-cloud/Ai-Sistem`  
**Default branch:** `main`  
**Public domain:** `ai-sistem.ru`

## 1. Project identity

AI-SISTEM is a product for intelligent solutions based on artificial intelligence, AI tools, and automation of digital processes. It is part of the Raymondovich ecosystem.

This repository is the public AI System website and its directly related product-facing code. It is not the repository for every project in the ecosystem.

Keep these boundaries explicit:

- `Ai-Sistem` / `ai-sistem.ru`: public AI System product and website.
- `Ai-Sistem-items` / `ai-sistem.online`: separate owner/developer workspace and related tools.
- `Ai-Sistem-Treader`: separate trading system and research codebase.
- `Raymondovich.ru`: ecosystem entry point.

Do not copy code, credentials, data, or responsibilities between these projects unless the user explicitly requests a defined integration.

## 2. Verified repository baseline

At the time of the initial repository inspection, the default branch contained:

- `README.md`: short product description and ecosystem links.
- `index.html`: a standalone static HTML landing page with inline CSS.
- GitHub Pages configured to publish from `main`.
- A root `CNAME` file for `ai-sistem.ru` (verify its current contents before changing it).

No framework, package manager, build system, backend, API, database, or test suite was identified in the inspected baseline. Do not assume that any of these exist.

The current landing page is a placeholder that states that the website is in development. Do not represent planned features as implemented features.

## 3. Operating principles

1. **Inspect before changing.** Read the relevant files, repository history when useful, and applicable skills before editing.
2. **Work only within the requested scope.** Do not redesign, expand, or restructure the product on your own.
3. **Preserve working behavior.** Keep the existing GitHub Pages publishing model unless the user explicitly approves a migration.
4. **No invented infrastructure.** Do not assume frameworks, dependencies, APIs, database schemas, hosting services, or integrations.
5. **No secrets in Git.** Never add API keys, passwords, access tokens, private keys, session cookies, or personal credentials to repository files, commits, logs, or examples.
6. **Fail safely.** If a task could affect production, user data, paid services, trading, or external accounts, identify the impact and obtain explicit authorization before the consequential action.
7. **Be precise in reporting.** Distinguish completed changes, checks actually run, and checks that could not be performed.

## 4. Repository boundaries and prohibited actions

Unless explicitly requested, do not:

- Modify or delete `CNAME`, domain configuration, DNS records, GitHub Pages settings, or Cloudflare settings.
- Change repository visibility, branch protection, permissions, GitHub Actions, deployment settings, or secrets.
- Add a framework, bundler, package manager, runtime, external dependency, analytics, tracking, or third-party script.
- Add authentication, payments, user accounts, data collection, AI API calls, or backend functionality.
- Add live AI execution, trading, exchange connectivity, order placement, or financial functionality.
- Modify the separate trading repository or import its implementation here.
- Replace the landing page with a speculative product interface.
- Delete or overwrite existing files without first inspecting their purpose and obtaining task-level authorization where the change is destructive.

A request to create documentation does not authorize implementation of the features described by that documentation.

## 5. Technical conventions

### Current website

- Treat the site as a static website unless the repository itself is deliberately migrated with approval.
- Prefer semantic HTML and accessible native browser behavior.
- Keep the implementation small and dependency-free.
- Do not introduce JavaScript when the requested behavior can be implemented reliably without it.
- Do not add inline event handlers.
- Do not add external fonts or remote assets without a clear requirement and approval.
- Preserve responsive behavior, readable contrast, keyboard access, and reduced-motion preferences when adding interactive effects.

### File and naming conventions

- Use lowercase kebab-case for new file and directory names, except for established conventional files such as `README.md`, `AGENTS.md`, and `CNAME`.
- Keep documentation in `docs/`.
- Keep reusable agent skills in `docs/agent-skill/`.
- Prefer focused files over large mixed-purpose documents.
- Do not create empty placeholder directories or files.

### Changes

- Make the smallest complete change that satisfies the task.
- Preserve unrelated content and formatting where practical.
- Update documentation when behavior, architecture, setup, or operational procedures actually change.
- Never claim a test passed unless it was run and its result was observed.

## 6. Required workflow

For every task:

1. Read this contract and the relevant skill documents.
2. Confirm the repository and branch. The intended repository is `raymondovich-cloud/Ai-Sistem`; the default branch is currently `main`.
3. Inspect the target files and their callers/references before editing.
4. State the intended scope internally and avoid unrelated changes.
5. Make the smallest safe change.
6. Run checks appropriate to the actual project and change:
   - For HTML changes: inspect document structure, links, metadata, responsive behavior, and browser-console risks.
   - For CSS changes: inspect responsive states, contrast, focus visibility, and reduced-motion behavior where applicable.
   - For documentation-only changes: check paths, internal links, consistency, and claims against the repository.
   - For deployment/domain tasks: inspect GitHub Pages and DNS independently; a successful commit is not proof of a successful deployment.
7. Review the final diff and confirm no secrets, unrelated edits, or accidental deletions were introduced.
8. Report changed files, commit/branch information when available, checks performed, and any remaining uncertainty.

## 7. Deployment and domain verification

A GitHub commit, a successful Pages build, DNS resolution, custom-domain verification, and HTTPS availability are separate states.

Never report the website as fully published based only on a successful commit or build.

For domain work, verify independently:

- The repository's `CNAME` value.
- GitHub Pages custom-domain configuration and deployment status.
- Authoritative DNS records and their current values.
- Public DNS resolution where an external resolver is available.
- HTTP and HTTPS reachability.
- Whether GitHub Pages has enabled the HTTPS enforcement option.

Do not alter DNS or hosting settings merely to clear a pending status without identifying the cause.

## 8. Product and content accuracy

- Use the product name **AI-SISTEM** consistently in prose, interface text, metadata, and documentation.
- Describe AI System as an AI tools and automation product; do not claim specific capabilities unless they exist in the code or are explicitly approved as roadmap copy.
- Keep the relationship to Raymondovich accurate: AI System is part of the ecosystem, not a replacement for the ecosystem entry point.
- Clearly label planned, experimental, unavailable, and production-ready functionality.
- Do not publish unsupported performance, security, privacy, pricing, or reliability claims.

## 9. Documentation system

Follow [the documentation maintenance skill](agent-skill/documentation-maintenance.md) whenever the project status, architecture, implementation findings, release information, or documentation policy changes.

Documentation hierarchy:

- `README.md`: current status, product-version state, documentation version, latest significant update, and links. It is not a changelog.
- `docs/ai-system/architecture.md`: current and intended architecture, clearly separating implemented from planned.
- `docs/ai-system/audit-findings.md`: evidence-based implementation state, limitations, and blockers.
- `docs/history/`: dated significant milestones and superseded historical records.
- `docs/agent-skill/`: task-specific agent procedures.

When a significant milestone occurs, update the authoritative detailed document first, then the audit if affected, then replace the README latest-update snapshot, and add a dated history entry. Keep product release versions separate from documentation-system versions. Do not invent a product version before a real release.

## 10. Definition of done

A task is complete only when:

- The requested scope has been implemented and unrelated files remain untouched.
- The resulting code or documentation is internally consistent.
- Relevant checks have been run, or limitations are explicitly stated.
- No credentials or sensitive data were introduced.
- Deployment or external configuration is not claimed as successful without independent verification.
- The final report accurately describes what changed and what remains outstanding.

## 11. Skill index

Use the smallest relevant skill set for the task:

- [Repository audit and change control](agent-skill/repository-audit.md)
- [Static website development](agent-skill/static-website.md)
- [GitHub Pages and custom domains](agent-skill/github-pages-domain.md)
- [AI product scope and safety](agent-skill/ai-product-safety.md)
- [Documentation maintenance](agent-skill/documentation-maintenance.md)
- [Automated repository checks](agent-skill/automated-checks.md)
