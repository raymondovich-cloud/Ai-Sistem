# AI System Design Layer

**Status:** Initial design workspace  
**Scope:** Visual design, design-system exploration, and isolated prototypes for `ai-sistem.ru`.

## Purpose

The `design/` directory is the only workspace for visual design work in this repository. It is intentionally isolated from the production website.

Design is developed and reviewed here first. The approved design is transferred into production only after explicit approval.

## Structure

- `index.html` — entry point for the design workspace; open at `/design/` when GitHub Pages serves the current branch/build.
- `styles/` — stylesheets used only by design previews.
- `experiments/` — visual explorations and alternative directions.
- `prototypes/` — consolidated, reviewable page and component prototypes.
- `assets/` — local visual assets used by design previews.

## Rules

1. Do not edit the production `index.html` while exploring design.
2. Do not import design stylesheets or prototype scripts into production before approval.
3. Keep design assets and CSS inside this directory.
4. Keep experiments independent; label their purpose and status.
5. Do not add frameworks, build tools, dependencies, remote fonts, or third-party scripts without approval.
6. Mark a direction as **Approved** only after the user explicitly approves it.
7. After approval, implement the approved design in production separately and verify the result.

## Workflow

1. Explore a visual direction in `experiments/`.
2. Build a coherent preview in `prototypes/`.
3. Review desktop and mobile layouts, accessibility, focus states, and reduced-motion behavior.
4. Record the decision and mark the selected prototype as approved.
5. Transfer the approved design to the production site in a separate implementation change.

## Current state

The workspace is scaffolded. No visual direction, brand tokens, component rules, or production design has been approved yet.
