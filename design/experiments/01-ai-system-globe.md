# Experiment 01 — AI.SYSTEM globe

**Status:** Exploring — responsive rendering correction in progress  
**Preview:** [../index.html](../index.html)  
**Created:** 2026-12-09

## Goal

Test a more expressive first-screen direction built around a rotating digital globe that represents AI.SYSTEM itself: one conceptual system with specialized agents and examples of external models/tools.

## Visual hypothesis

- Dark spatial environment with layered light, depth, and restrained orange/cyan accents.
- Large animated globe occupies the right side of the desktop hero.
- The system core is visually distinct from its nodes.
- Specialized agents are presented separately from external model/platform and coding-tool examples.
- The globe remains decorative on the canvas layer; an accessible list below provides equivalent selection controls.

## Prototype behavior

- Procedural canvas globe with rotation, latitude/longitude grid, network connections, and selectable nodes.
- Hovering a visible node updates the information card.
- Agent chips below the hero select the corresponding conceptual node.
- Motion is reduced when the operating system requests reduced motion.
- Responsive layout shifts the hero into a vertical composition on narrow screens.

## Accuracy boundary

All agents and technology labels are illustrative placeholders for a design exploration. They do not indicate that these agents, providers, integrations, or capabilities are currently implemented or available in AI.SYSTEM.

## Rendering correction\n\nThe first review exposed two issues on the target mobile browser: the globe was not reliably visible, and the layout could exceed the viewport. The preview now includes a CSS-rendered fallback globe if canvas initialization fails, stronger globe contrast, and tighter responsive width constraints. Browser verification on the user device is still required.\n\n## Review checklist

- [ ] Review the visual hierarchy and globe scale on desktop.
- [ ] Review labels and interaction on mobile.
- [ ] Check contrast, keyboard focus, and reduced-motion behavior in a browser.
- [ ] Decide whether the globe metaphor and color direction should be retained, revised, or rejected.
