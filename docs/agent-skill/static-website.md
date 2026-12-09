---
name: static-website
description: Maintain the AI System static website without introducing an unapproved framework or build system.
version: 1.0.0
---

# Skill: Static website development

## When to use

Use for changes to `index.html`, website content, metadata, styles, assets, accessibility, and responsive behavior.

## Baseline assumptions

The inspected baseline is a standalone static HTML page with CSS embedded in `index.html`. No JavaScript application framework, bundler, package manager, or automated test suite was identified. Recheck the repository before relying on this baseline.

## Implementation rules

- Keep the site static and dependency-free unless a migration is explicitly approved.
- Use semantic elements and a logical heading hierarchy.
- Set and maintain the document language, viewport, title, and useful description metadata.
- Keep content truthful: do not advertise unimplemented tools, integrations, or AI capabilities as available.
- Use responsive layouts that work on narrow mobile screens and larger viewports.
- Maintain visible keyboard focus and sufficient text/background contrast.
- Respect `prefers-reduced-motion` when adding non-essential motion.
- Use descriptive link text and meaningful accessible names.
- Avoid unnecessary external requests, remote scripts, tracking, and third-party embeds.
- Do not add forms that collect personal information without an approved data-handling design.

## Validation checklist

- HTML structure is valid and elements are properly nested.
- Page title, language, viewport, and description are present and accurate.
- All internal and external links are intentional and use the correct destinations.
- No placeholder links or misleading calls to action remain.
- Layout remains usable on mobile and desktop widths.
- Keyboard navigation and focus visibility work.
- No console errors or failed required assets are introduced, when browser testing is available.
- The published page is not assumed to be updated until deployment is independently checked.

## Scope boundary

Do not change DNS, GitHub Pages configuration, authentication, backend services, analytics, or product architecture as part of an ordinary visual/content task.
