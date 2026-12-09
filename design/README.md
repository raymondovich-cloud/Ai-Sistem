# AI System Design Layer

**Status:** Approved design transferred to production; preview retained  
**Scope:** Visual design, design-system exploration, and isolated prototypes for ai-sistem.ru.

## Purpose
The design/ directory is the isolated workspace and archive for visual design. The currently approved monochrome direction has been transferred to the production root after explicit user approval.

## Structure
- index.html — current design preview entry point, served at /design/.
- styles/ — stylesheets used only by design previews.
- scripts/ — local scripts used only by design previews.
- experiments/ — visual explorations and alternative directions.
- prototypes/ — consolidated, reviewable page and component prototypes.
- assets/ — local visual assets used by design previews.

## Rules
1. Do not edit the production root index.html while exploring design.
2. Do not import design stylesheets or prototype scripts into production before approval.
3. Keep design assets, CSS, and scripts inside this directory.
4. Keep experiments independent; label their purpose and status.
5. Do not add frameworks, build tools, dependencies, remote fonts, or third-party scripts without approval.
6. Mark a direction as Approved only after the user explicitly approves it.
7. After approval, implement the approved design in production separately and verify the result.

## Workflow
1. Explore a visual direction in experiments/.
2. Build a coherent preview in prototypes/ and expose the current review through index.html.
3. Review desktop and mobile layouts, accessibility, focus states, and reduced-motion behavior.
4. Record the decision and mark the selected prototype as approved.
5. Transfer the approved design to the production site in a separate implementation change.

## Current exploration
**Experiment 02 — AI.SYSTEM architecture** is the active direction. It replaces the globe metaphor with a product-led architecture visualization: a central system layer, illustrative specialized roles, application areas, external technology examples, and a transparent product-evolution section.

The current preview remains a static design concept. Production code is maintained at the repository root; the preview is not the canonical production entry point.
