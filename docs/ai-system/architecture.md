# AI-SISTEM — Architecture

**Document version:** 1.1.0  
**Status:** Approved monochrome public landing published in source; directory-based routes established as the convention  
**Last verified:** 2026-12-09  
**Repository:** `raymondovich-cloud/Ai-Sistem`

## 1. Product identity

AI-SISTEM is a public product within the Raymondovich ecosystem. Its direction is intelligent solutions based on artificial intelligence, AI tools, and automation of digital processes.

The public landing page presents the product and its direction. It does not imply that planned AI capabilities, user accounts, or a working application are already available.

## 2. Project boundaries

| Project | Responsibility |
|---|---|
| `Ai-Sistem` / `ai-sistem.ru` | Public AI-SISTEM product website and directly related public product code |
| `Ai-Sistem-items` / `ai-sistem.online` | Separate owner/developer workspace and related tools |
| `Ai-Sistem-Treader` | Separate trading system and research codebase |
| `Raymondovich.ru` | Entry point to the Raymondovich ecosystem |

Integration between these projects must be explicit, documented, and authorized.

## 3. Implemented website structure

The production website is a dependency-free static website published by GitHub Pages from `main`.

- `index.html` — public landing page.
- `styles/base.css` — shared production visual system.
- `scripts/landing.js` — interaction layer for the navigation drawer.
- `auth/index.html` — public status page; authentication is not implemented.
- `docs/index.html` — introductory public documentation page.
- `assets/ai-system-as-mark.svg` — approved A/S brand mark.
- `design/` — isolated design archive and preview; not the production entry point.
- `CNAME` — custom-domain file; do not modify without a separate instruction.

The production landing uses the approved monochrome direction: near-black, charcoal, neutral gray, and white; restrained typography, thin separators, outlined controls, and the approved A/S mark.

## 4. URL and page architecture

Use **directory-based, path-style URLs** for all future top-level product sections. Do not build the section structure as hash routes such as `/#profile` or `/app.html#profile`.

Examples:

- `https://ai-sistem.ru/` → root `index.html`.
- `https://ai-sistem.ru/profile/` → `profile/index.html`.
- `https://ai-sistem.ru/tools/` → `tools/index.html`.
- `https://ai-sistem.ru/agents/` → `agents/index.html`.

GitHub Pages serves an `index.html` inside a directory at that directory's URL. Therefore a future section should be created as a real folder with its own `index.html`, not as an empty directory or a client-side hash route.

### Shared resources and navigation

- Production shared assets must use root-absolute paths, for example `/styles/base.css`, `/scripts/landing.js`, and `/assets/...`. This keeps them resolving correctly from nested routes such as `/profile/`.
- Links between pages should use path URLs, for example `/profile/` and `/tools/`.
- Hash fragments may still be used only for in-page anchors on the same document, such as `/#product`; they are not the routing mechanism for product sections.
- Each future route must have a meaningful page title, metadata, semantic content, responsive layout, and clear navigation back to the public root.
- Do not create a route until its page purpose and content are defined. No placeholder section directories are created by this convention alone.

### Future application evolution

The current site remains static. This routing convention does not provide authentication, authorization, backend services, user data storage, AI execution, or a single-page application. Those capabilities require separate architecture and implementation decisions.

## 5. Current capability boundary

The public site currently provides a product landing page, a navigation drawer with FAQ and GitHub repository link, an introductory documentation page, and an authorization status page. The authorization status page is informational only; it does not authenticate users. It does not contain implemented AI execution, API, database, authentication, user account, or payment functionality.

## 6. Hosting and security

GitHub Pages deployment, custom-domain configuration, DNS, and HTTPS are independent states. Do not change hosting or DNS settings without explicit authorization. Never place secrets or server-side credentials in browser-delivered files.

## 7. Architecture change process

When implementation materially changes:
1. Update this document.
2. Update `docs/ai-system/audit-findings.md`.
3. Update the root README status.
4. Add a dated history entry for significant milestones.
5. Verify claims against the actual repository and available checks.
