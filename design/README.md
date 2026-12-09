# AI System Design Layer

**Status:** Active visual exploration  
**Scope:** Visual design, design-system exploration, and isolated prototypes for `ai-sistem.ru`.

## Purpose

The `design/` directory is the isolated workspace for visual design. The approved design is transferred into production only after explicit approval.

## Structure

- `index.html` — current design preview entry point, served at `/design/`.
- `styles/` — stylesheets used only by design previews.
- `scripts/` — local scripts used only by design previews.
- `experiments/` — visual explorations and alternative directions.
- `prototypes/` — consolidated, reviewable page and component prototypes.
- `assets/` — local visual assets used by design previews.

## Rules

1. Do not edit the production root `index.html` while exploring design.
2. Do not import design stylesheets or prototype scripts into production before approval.
3. Keep design assets, CSS, and scripts inside this directory.
4. Keep experiments independent; label their purpose and status.
5. Do not add frameworks, build tools, dependencies, remote fonts, or third-party scripts without approval.
6. Mark a direction as **Approved** only after the user explicitly approves it.
7. After approval, implement the approved design in production separately and verify the result.

## Workflow

1. Explore a visual direction in `experiments/`.
2. Build a coherent preview in `prototypes/` and expose the current review through `index.html`.
3. Review desktop and mobile layouts, accessibility, focus states, and reduced-motion behavior.
4. Record the decision and mark the selected prototype as approved.
5. Transfer the approved design to the production site in a separate implementation change.

## Current exploration

**Experiment 01 — AI.SYSTEM globe** is in **Exploring** status. The current direction layers a large, rotating, cropped globe into the full-width hero directly beneath the header, with the headline and primary action on the left and permitted overlap between text and globe. Conceptual agent nodes remain visually distinct from examples of external models/tools.

This is a design prototype only. Its labels are illustrative and do not claim that the represented agents or integrations are implemented.
