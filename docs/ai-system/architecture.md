# AI-SISTEM — Architecture

**Document version:** 1.3.0  
**Status:** Public website with initial Supabase email/password authentication  
**Last verified:** 2026-12-09  
**Repository:** `raymondovich-cloud/Ai-Sistem`

## 1. Product identity

AI-SISTEM is a public product within the Raymondovich ecosystem. Its product direction consists of two distinct areas:

1. **Crypto-market analysis and trading system.** The intended scope includes monitoring cryptocurrency price dynamics, analyzing relationships between assets and trading pairs (including USDT- and BTC-quoted pairs), delivering futures signals through Telegram, strategy testing on a demo account, and a real-account trading mode.
2. **AI-assisted IT product development and management.** The intended scope is a Telegram bot with up to 15 specialized AI experts (for example, programmer, designer, analyst, and product specialist), coordinated task distribution and collaboration. Telegram is the first planned interface; a web interface on ai-sistem.ru is a later stage.

These are product directions and target capabilities, not claims that the services are currently available. The public website does not provide trading, exchange connectivity, AI execution, expert orchestration, or trading functionality.

## 2. Project boundaries

| Project | Responsibility |
|---|---|
| `Ai-Sistem` / `ai-sistem.ru` | Public AI-SISTEM product website, user-facing interface, onboarding and account entry point |
| `Ai-Sistem-items` / `ai-sistem.online` | Separate owner/developer workspace and related tools |
| `Ai-Sistem-Treader` | Separate trading system and research codebase |
| `Raymondovich.ru` | Entry point to the Raymondovich ecosystem |

Integration between these projects must be explicit, documented, and authorized. The public landing may present the trading direction without importing trading-engine code or responsibilities into this repository.

## 3. Implemented website structure

The production website is a static website published by GitHub Pages from `main`, without a build system or application framework. The authentication page uses one pinned Supabase JavaScript browser ESM dependency.

- `index.html` — public landing page presenting the two product directions.
- `styles/base.css` — shared production visual system, including account UI styles.
- `scripts/landing.js` — interaction layer for the navigation drawer.
- `scripts/auth.js` — browser-side Supabase Auth flows.
- `auth/index.html` — email/password registration, sign-in, password recovery, and account session state.
- `docs/index.html` — introductory public documentation page.
- `assets/ai-system-as-mark.svg` — approved A/S brand mark.
- `design/` — isolated design archive and preview; not the production entry point.
- `CNAME` — custom-domain file; do not modify without a separate instruction.

The production landing uses the approved monochrome direction: near-black, charcoal, neutral gray, and white; restrained typography, thin separators, outlined controls, and the approved A/S mark.

## 4. URL and page architecture

Use **directory-based, path-style URLs** for all future top-level product sections. Do not build the section structure as hash routes such as `/#profile` or `/app.html#profile`.

Examples:

- `https://ai-sistem.ru/` → root `index.html`.
- `https://ai-sistem.ru/auth/` → account entry and authentication.
- `https://ai-sistem.ru/profile/` → future user profile.
- `https://ai-sistem.ru/tools/` → future user tools.
- `https://ai-sistem.ru/agents/` → future AI agents interface.

GitHub Pages serves an `index.html` inside a directory at that directory's URL. Therefore a future section should be created as a real folder with its own `index.html`, not as an empty directory or a client-side hash route.

### Shared resources and navigation

- Production shared assets must use root-absolute paths, for example `/styles/base.css`, `/scripts/landing.js`, and `/assets/...`. This keeps them resolving correctly from nested routes.
- Links between pages should use path URLs, for example `/profile/` and `/tools/`.
- Hash fragments may still be used only for in-page anchors on the same document; they are not the routing mechanism for product sections.
- Each future route must have a meaningful page title, metadata, semantic content, responsive layout, and clear navigation back to the public root.
- Do not create a route until its page purpose and content are defined.

## 5. Authentication architecture

The initial account system is implemented through Supabase Auth in the browser:

- Email/password registration with full name stored in Auth user metadata.
- Email confirmation redirect to `/auth/`.
- Email/password sign-in.
- Persistent browser session and automatic token refresh through the Supabase client.
- Password reset request and recovery password update.
- Sign-out.

The dedicated Supabase project is `AI-SISTEM.ru`, reference `vyrbjbmxtqahtwmnulmu`, region `eu-west-1`. The client uses its public project URL and publishable key. No secret/service-role key is present in website code.

Supabase Auth owns identity and credential storage. This milestone does not create application profile tables, role assignments, RLS policies, a private API, server-side session validation, or protected product routes. A valid browser session does not automatically authorize access to future application data.

Required project URL and SMTP configuration is documented in [authentication.md](authentication.md). The authentication flow must not be described as fully production-verified until email confirmation and recovery have been tested on the live domain.

## 6. Current capability boundary

The public site provides the product landing page for the two directions, a navigation drawer with FAQ and GitHub repository link, an introductory documentation page, and a working initial email/password authentication client.

No exchange integration, futures signal delivery, demo or real-account trading, AI expert execution, task orchestration, application profile database, roles, subscriptions, privileged API, or payment functionality is implemented in this repository.

## 7. Hosting and security

GitHub Pages deployment, custom-domain configuration, DNS, and HTTPS are independent states. Do not change hosting or DNS settings without explicit authorization.

The browser may contain only the Supabase publishable key. Never expose a secret key, service-role key, database password, or Supabase access token. When application data is introduced, define grants and Row Level Security policies before exposing tables. Do not use user-editable Auth metadata for authorization decisions.

## 8. Architecture change process

When implementation materially changes:
1. Update this document.
2. Update `docs/ai-system/audit-findings.md`.
3. Update the root README status.
4. Add a dated history entry for significant milestones.
5. Verify claims against the actual repository and available checks.
