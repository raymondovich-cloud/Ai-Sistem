# Experiment 03 — Compact technology company landing page

**Status:** Compact navigation and wordmark revision implemented on main
**Preview:** `/design/`

## Goal
Present AI.SYSTEM as a technology company and public product, not as the authenticated product workspace.

## User direction
- Shorten the page substantially and reduce excessive vertical scrolling.
- Return to near-black graphite tones with clear orange accents.
- Use a compact, minimal row treatment inside the right-side overlay drawer while preserving its width.
- Preserve the header and ecosystem footer visual language.
- Keep the landing page separate from future authentication and product workspace routes.

## Implementation
- Reduced the content to a compact hero, product statement, approach, and development status.
- Replaced champagne/copper palette with black, neutral gray, and orange.
- Added a full-height right-side menu panel, dimmed backdrop, close button, Escape handling, focus return, and background scroll lock.
- Reduced navigation row height and typography without changing the panel width.
- Changed the visible brand spelling to AI-SYSTEM and replaced the former diamond mark with a compact three-line symbol.
- Kept all ecosystem footer links.
- No authentication, plugins, downloads, social accounts, or other unimplemented product actions are presented as available.

## Review points
- Check page length and composition on mobile and desktop.
- Check drawer width, overlay, close behavior, keyboard interaction, and responsive layout.
- Confirm orange accent intensity and overall visual balance.

## Decision
The design preview remains isolated in `design/` and is not production code. The latest visual revision is committed to `main`; browser/device rendering still requires review.
