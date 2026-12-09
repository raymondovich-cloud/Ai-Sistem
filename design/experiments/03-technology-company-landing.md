# Experiment 03 — Compact technology company landing page

**Status:** Approved and transferred to production source
**Preview archive:** `/design/`  
**Production:** `/`

## Goal
Present AI-SISTEM as a technology company and public product, not as the authenticated product workspace.

## User direction
- Shorten the page substantially and reduce excessive vertical scrolling.
- Use a strict monochrome palette: near-black, charcoal, neutral gray, and white; no orange accents.
- Use a compact, minimal row treatment inside the right-side overlay drawer while preserving its width.
- Use a restrained technology-site visual language: centered typography, thin separators, outlined controls, white primary action, and a framed workspace concept.
- Keep the landing page separate from future authentication and product workspace routes.

## Implementation
- Reduced the content to a compact hero, product statement, approach, and development status.
- Replaced the orange-accent direction with a monochrome black, charcoal, gray, and white palette.
- Added a full-height right-side menu panel, dimmed backdrop, close button, Escape handling, focus return, and background scroll lock.
- Simplified navigation and controls into restrained outlined elements; kept the menu interaction and responsive behavior.
- Retained the approved A/S mark and AI-SISTEM wordmark in the header and footer.
- Kept all ecosystem footer links.
- No authentication, plugins, downloads, social accounts, or other unimplemented product actions are presented as available.

## Review points
- Check page length and composition on mobile and desktop.
- Check drawer width, overlay, close behavior, keyboard interaction, and responsive layout.
- Confirm orange accent intensity and overall visual balance.

## Decision
The user approved this monochrome direction for production. Its HTML, CSS, menu script, and A/S mark were transferred to the root production structure. The design preview remains available at `/design/` as an archive. The browser/device rendering and Pages deployment still require independent verification.
