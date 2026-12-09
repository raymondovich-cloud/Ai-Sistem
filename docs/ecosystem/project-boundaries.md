# AI System — Shared Project Boundaries

**Document ID:** `AI-SYSTEM-REPOSITORY-BOUNDARIES`  
**Document version:** `1.0.0`  
**Status:** Approved baseline for repository separation  
**Effective date:** 2026-12-09  
**Applies to:** `raymondovich-cloud/Ai-Sistem`, `raymondovich-cloud/Ai-Sistem-items`, `raymondovich-cloud/Ai-Sistem-Treader`

> This document is intentionally identical in all three repositories. It defines their shared system boundary; it does not merge them into one codebase or grant one repository authority over another.

## 1. Purpose

The three repositories are parts of one AI System product family, but they have different responsibilities. Their relationship must be maintained through explicit, documented interfaces—not by copying implementation or mixing unrelated concerns.

The rule is:

**One product family, three separately governed repositories, one clearly defined owner for each responsibility.**

This document is the shared source of truth for repository ownership and cross-repository boundaries. Repository-specific architecture, implementation details, setup, tests, and operational procedures remain documented in the repository that owns them.

## 2. Repository map and responsibility

| Repository | Domain / identity | Primary responsibility | Must not become |
|---|---|---|---|
| `raymondovich-cloud/Ai-Sistem` | `ai-sistem.ru` — public AI System product | User-facing product, public website and user interface; user-facing entry points and Telegram connection experience | Developer control panel, data laboratory, trading engine or backtesting codebase |
| `raymondovich-cloud/Ai-Sistem-items` | `ai-sistem.online` — owner/developer workspace | Private working surface, Dashboard, development and operational tools, data acquisition/export utilities, and tool-specific interfaces | Public end-user product, duplicate of the trading engine, or owner of trading decisions |
| `raymondovich-cloud/Ai-Sistem-Treader` | Python trading core | Authoritative trading-domain implementation: market-data semantics, strategy evaluation, signals, positions, margin/liquidation, risk calculations, simulation and backtesting | Public website, general-purpose dashboard, or shared dumping ground for unrelated web infrastructure |

### 2.1 `Ai-Sistem` — public product (`ai-sistem.ru`)

Owns:
- The public-facing AI System website and product presentation.
- User-facing screens and interaction flows.
- Product-facing account and onboarding experience when those features are implemented.
- User-facing Telegram connection and interaction experience when implemented.
- Presentation of results received through an approved integration contract.

Does not own:
- Developer-only dashboards and internal data-management tools.
- Historical exchange archive collection and research workflows that belong to the workspace.
- Strategy rules, financial calculations, risk management, order lifecycle simulation or backtesting.
- Exchange private credentials or direct browser-side private exchange operations.

The presence of a user-facing screen does not make this repository the owner of the business logic behind a trading calculation.

### 2.2 `Ai-Sistem-items` — owner/developer workspace (`ai-sistem.online`)

Owns:
- The private owner/developer workspace and its Dashboard.
- Interfaces for development, diagnostics and operational tools.
- Data acquisition, archive download, packaging, inspection and export utilities.
- Tool-specific workflows, including the Bundle tool (currently a placeholder; its implementation must follow separately approved requirements).
- Authorized orchestration of workflows across the other components, but only through explicit interfaces.

Does not own:
- The public end-user product interface.
- Trading strategies, signal decisions, position accounting, margin/liquidation formulas, risk logic or backtest execution semantics.
- A second implementation of functionality already authoritative in the Python trading core.

The workspace may prepare, validate, store temporarily, or transfer datasets and configuration inputs. It must not reinterpret them into independent trading decisions or silently alter the core's financial assumptions.

### 2.3 `Ai-Sistem-Treader` — Python trading core

Owns the authoritative implementation of:
- Trading-domain market data models and source semantics.
- Strategy contracts, strategy evaluation and signal generation.
- Position lifecycle, fills and financial ledger behavior.
- Margin, maintenance margin, liquidation and risk calculations.
- Backtesting, research protocols, controls, validation and reproducibility.
- Trading-specific exchange adapters and domain validation.

The trading core is the **single source of truth** for trading calculations and research results. Other repositories may request calculations or consume outputs; they must not recreate these calculations.

Current operating constraints remain those in the trading repository's own agent contract and safety documentation. In particular, research/simulation status does not imply live execution capability or authorization. Live trading, private order placement, or changes to safe execution defaults require separate explicit authorization and their own safety review.

Does not own:
- Public website pages, user-facing product design or Telegram UI.
- The owner/developer Dashboard or general-purpose data-download interface.
- Unrelated ecosystem services, hosting configuration or shared web infrastructure.

## 3. Ownership matrix

| Capability / concern | Authoritative owner | Other repositories may |
|---|---|---|
| Public product website and user UI | `Ai-Sistem` | Link to it or consume approved public outputs |
| Telegram user connection experience | `Ai-Sistem` | Provide approved backend/core capabilities through a defined contract |
| Owner/developer Dashboard | `Ai-Sistem-items` | Link to it from authorized owner surfaces |
| Data archive download, packaging and export tools | `Ai-Sistem-items` | Supply validated data to the trading core through an explicit input contract |
| Trading market-data domain semantics | `Ai-Sistem-Treader` | Supply raw/source files without redefining their meaning |
| Strategy rules and signal generation | `Ai-Sistem-Treader` | Display or route results; never independently reproduce the logic |
| Positions, margin, liquidation and risk calculations | `Ai-Sistem-Treader` | Display core outputs; never become a second calculation authority |
| Backtesting and research validation | `Ai-Sistem-Treader` | Initiate an approved run and display its provenance/results |
| Cross-component interface definitions | Explicitly versioned contract, agreed by owners of affected repositories | Implement only the contract relevant to that repository |

If a capability is not listed, do not infer ownership. Record and resolve the ownership decision before implementing it.

## 4. Allowed interaction model

The repositories may cooperate, but integration must be explicit and narrow.

### 4.1 Conceptual flow

A permitted high-level flow is:

1. `Ai-Sistem-items` obtains or prepares data and configuration through its tools.
2. Data intended for trading research is handed to `Ai-Sistem-Treader` through a documented, validated input format.
3. `Ai-Sistem-Treader` performs authoritative trading-domain processing and produces results with provenance.
4. `Ai-Sistem-items` may inspect, manage or export those results for owner/developer workflows.
5. `Ai-Sistem` may present approved product-facing capabilities or results through a separately defined service/API contract.

This is an architectural boundary, not a claim that these integrations are currently implemented or deployed.

### 4.2 Integration requirements

Before connecting repositories, document:
- The caller and the authoritative owner of the operation.
- The interface type and location (API, file bundle, queue, or another explicitly approved mechanism).
- A versioned request/response or file schema.
- Data provenance, source, symbol/instrument, price type, units, precision and timestamp/timezone semantics where applicable.
- Authentication and authorization requirements, without placing secrets in Git.
- Validation, error handling, retry/idempotency behavior and fail-closed conditions.
- Compatibility and migration policy.
- Tests proving the contract at the boundary.

A file transfer or API call does not transfer domain ownership. For example, a workspace can submit market data, but the trading core remains responsible for deciding whether that data is valid for a particular calculation.

### 4.3 Trading-data integrity

For any data entering the trading core:
- Preserve source identity and distinguish Last Price, Mark Price, Index Price and other price types.
- Preserve exact units, precision, interval boundaries and timestamp semantics.
- Do not silently fill gaps, substitute one source/type for another, or discard malformed records.
- Reject ambiguous, incomplete or incompatible inputs when correctness cannot be established.
- Preserve dataset/configuration identifiers and hashes when reproducibility requires them.

The detailed trading rules and financial assumptions are governed only by the trading core's own documentation.

## 5. Hard separation rules

Unless the owner explicitly approves a narrowly scoped integration or migration:

1. Do not copy trading strategies, risk formulas, position lifecycle logic, liquidation logic or backtest engines into `Ai-Sistem` or `Ai-Sistem-items`.
2. Do not move public product UI, Telegram presentation flows or owner Dashboard code into the Python trading core.
3. Do not turn `Ai-Sistem-items` into a second public product or a second trading engine.
4. Do not make `Ai-Sistem` a developer-only control panel or research data store.
5. Do not create hidden cross-repository dependencies, shared mutable files, or undocumented direct database access.
6. Do not let one repository silently change another repository's configuration, data, deployment, secrets, permissions or production behavior.
7. Do not assume that a planned feature, API, service, database, integration or deployment exists merely because this document describes a possible interaction.
8. Do not add credentials, API keys, exchange secrets, access tokens or private user data to any repository.
9. Do not introduce a new runtime, framework, dependency or hosting component in another repository as a shortcut around its own architecture and approval process.
10. Do not change the trading core's live-trading safety defaults or add private order execution as an incidental part of integration work.

## 6. Change-control protocol for cross-repository work

A task is cross-repository if it changes:
- An interface consumed or produced by another repository.
- A shared data schema or protocol.
- Responsibility ownership or a boundary described here.
- Authentication, authorization, credentials or trust between components.
- Deployment or runtime behavior that another component depends on.

For cross-repository work:

1. Identify every affected repository before editing.
2. Identify the authoritative owner of the behavior/data.
3. Read each affected repository's `AGENTS.md`, agent contract and relevant skills.
4. Write the interface or migration contract before implementation.
5. Make the smallest coordinated changes; keep repository-specific code in its owning repository.
6. Add boundary and compatibility tests where applicable.
7. Update local architecture/audit documentation in each affected repository.
8. Update this shared document in all three repositories only when ownership, boundaries, or shared integration rules actually change.
9. Verify that all three copies have identical content and the same document version.
10. Report repository-by-repository commits/PRs, checks, deployment status and any unverified integration.

A change to one repository does not automatically authorize changes to the other two.

## 7. Shared-document governance

- This file must exist at the same path in all three repositories: `docs/ecosystem/project-boundaries.md`.
- The three copies must be byte-for-byte identical after every approved update.
- The document version changes only when its rules or meaning change; formatting-only edits do not require a version bump.
- Repository-specific status and implementation details must not be copied into this shared document. Keep them in each repository's own README and architecture/audit documents.
- If a copy is missing or differs, treat it as documentation drift and reconcile it through reviewed changes.
- A local repository contract may impose stricter rules. It may not silently weaken the shared boundaries. If there is a conflict, stop and resolve it explicitly.

## 8. Out of scope

This document does not:
- Define or promise a deployed API, backend, database, message broker or authentication system.
- Specify the implementation of the Bundle tool.
- Approve live trading or private exchange order execution.
- Define product pricing, subscriptions or commercial terms.
- Replace repository-specific architecture, security, testing, release or operational documentation.
- Authorize changes to DNS, domains, GitHub Pages, Cloudflare, secrets or production accounts.

## 9. Repository-local adoption checklist

For each repository, verify:
- [ ] This exact document exists at `docs/ecosystem/project-boundaries.md`.
- [ ] The repository's README links to this document.
- [ ] Its `AGENTS.md` or agent contract identifies the repository's role consistently with Section 2.
- [ ] No local instruction contradicts or weakens the shared boundary.
- [ ] The document version and content match the copies in the other two repositories.

---

**End of shared project-boundaries document.**
