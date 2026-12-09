# AI System — Architecture

**Document version:** 1.0.0  
**Status:** Initial baseline; public website is a static placeholder  
**Last verified:** 2026-12-09  
**Repository:** `raymondovich-cloud/Ai-Sistem`

## 1. Product identity

AI System is a public product within the Raymondovich ecosystem. Its stated direction is intelligent solutions based on artificial intelligence, AI tools, and automation of digital processes.

This document distinguishes the current implementation from the product's broader direction. A product description is not evidence that a capability has already been implemented.

## 2. Project boundaries

| Project | Responsibility |
|---|---|
| `Ai-Sistem` / `ai-sistem.ru` | Public AI System product website and directly related public product code |
| `Ai-Sistem-items` / `ai-sistem.online` | Separate owner/developer workspace and related tools |
| `Ai-Sistem-Treader` | Separate trading system and research codebase |
| `Raymondovich.ru` | Entry point to the Raymondovich ecosystem |

Integration between these projects must be explicit, documented, and authorized. This repository must not become a shared dumping ground for unrelated project code.

## 3. Verified implementation baseline

The repository was inspected on 2026-12-09. The verified baseline includes:

- A standalone `index.html`.
- HTML metadata, responsive viewport configuration, semantic page content, and CSS embedded in the HTML document.
- A simple public placeholder showing the AI.SYSTEM identity and «Сайт в разработке» status.
- A short `README.md` and GitHub Pages-oriented repository setup.
- A root `CNAME` file was present during the initial inspection; verify its contents before relying on it.

No application framework, package manager, bundler, JavaScript application, backend, API, database, authentication, payment processing, or automated test suite was identified during this inspection.

This is an observed baseline, not a guarantee that future repository revisions will remain unchanged.

## 4. Current logical structure

The current delivered website is a single static page:

1. Document metadata and title.
2. Brand identity.
3. Development-status indicator.
4. Short product description.
5. Link to Raymondovich.

There is currently no implemented application-layer architecture beyond this static page.

## 5. Intended architectural direction

Future AI functionality, integrations, user accounts, data processing, and automation are not specified by the current code baseline. They require separate product and technical decisions before implementation.

Before introducing a new runtime or external service, document:

- The user problem and intended capability.
- Frontend and backend responsibilities.
- Data flow and trust boundaries.
- Provider/API dependencies and credential storage.
- Authentication and authorization requirements, if applicable.
- Failure handling, observability, and testing strategy.
- Deployment and operational ownership.

Do not infer a future architecture from the product name or marketing description.

## 6. Hosting boundary

The current repository is configured as a static-site project using GitHub Pages from `main` according to the initial repository inspection.

Publishing status, custom-domain verification, DNS resolution, and HTTPS are independent operational states. See [the GitHub Pages and domain skill](../agent-skill/github-pages-domain.md) for the verification procedure.

Do not change DNS, domain settings, or Pages configuration as part of ordinary website implementation.

## 7. Security and data boundaries

- No secrets or credentials may be committed.
- Browser-delivered code must never contain server-side API credentials.
- No user data collection should be introduced without an approved data-handling design.
- External AI agents must not perform consequential actions without explicit authorization boundaries and appropriate confirmation.
- Trading and exchange execution remain outside this repository's current scope.

## 8. Architecture change process

When the implementation materially changes:

1. Update this document to describe the architecture that actually exists.
2. Update [audit findings](audit-findings.md).
3. Update the root README's current status and latest-update block.
4. Add a dated history entry for a significant milestone.
5. Update relevant agent skills and setup instructions.
6. Verify all claims against the code and tests.
