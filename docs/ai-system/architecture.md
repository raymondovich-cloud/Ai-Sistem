# AI-SISTEM — Architecture

**Document version:** 1.7.0  
**Status:** Public website with Supabase authentication and a read-only Bybit spot ticker  
**Last verified:** 2026-12-10  
**Repository:** `raymondovich-cloud/Ai-Sistem`

## 1. Product identity

AI-SISTEM is a public product within the Raymondovich ecosystem. Its product direction consists of two distinct areas:

1. **Crypto-market analysis and trading system.** The intended scope includes monitoring cryptocurrency price dynamics, analyzing relationships between assets and trading pairs (including USDT- and BTC-quoted pairs), delivering futures signals through Telegram, strategy testing on a demo account, and a real-account trading mode.
2. **AI-assisted IT product development and management.** The intended scope is a Telegram bot with up to 15 specialized AI experts (for example, programmer, designer, analyst, and product specialist), coordinated task distribution and collaboration. Telegram is the first planned interface; a web interface on ai-sistem.ru is a later stage.

These are product directions and target capabilities, not claims that the services are currently available. The public website does not provide trading-account connectivity, order execution, AI execution, or expert orchestration.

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
- `scripts/landing.js` — interaction layer for opening/closing the navigation drawer and product-direction carousel.
- `scripts/menu-auth.js` — reads the Supabase browser session and switches the drawer between sign-in and sign-out states.
- `scripts/market-strip.js` — isolated canvas component for the live BTC/USDT and ETH/USDT spot ticker.
- `scripts/supabase-client.js` — shared browser Supabase client configuration.
- `scripts/auth.js` — registration, email/username sign-in, recovery-link handling, and account session state.
- `scripts/password-recovery.js` — email-only password-reset request from the dedicated recovery page.
- `auth/index.html` — registration, email/username sign-in, password-reset callback/new-password form, password visibility controls, and account session state.
- `auth/recovery/index.html` — dedicated password-reset request page requiring an email address.
- `supabase/migrations/` — versioned database schema changes.
- `supabase/functions/username-sign-in/index.ts` — server-side username-to-Auth sign-in flow.
- `supabase/config.toml` — Edge Function JWT verification configuration.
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

The dedicated Supabase project is `AI-SISTEM.ru`, reference `vyrbjbmxtqahtwmnulmu`, region `eu-west-1`.

### Registration and identity

- Supabase Auth owns email identity and password credentials.
- New registration requires full name, unique username, email, and password.
- The database trigger reads the submitted username from signup metadata and creates a canonical mapping in `public.account_usernames`.
- Usernames are normalized to lowercase, 3–30 characters, and restricted to Latin letters, digits, dot, hyphen, and underscore.
- The mapping table has RLS enabled. Browser roles `anon` and `authenticated` have no table grants or policies. The server-side function reads it with a Supabase secret key.
- Existing Auth users created before username registration have no automatic username mapping and continue to sign in by email.

### Sign-in and session

- Email + password uses Supabase Auth `signInWithPassword` directly from the browser.
- Username + password uses the `username-sign-in` Edge Function to resolve the username to the user's Auth email, authenticate with Supabase Auth, and return a session.
- The browser stores the returned session through `supabase.auth.setSession`.
- Supabase JS maintains the persistent browser session and automatic token refresh.
- Password reset is requested from `/auth/recovery/`, which requires a valid email address and sends the Supabase recovery email with a redirect to `/auth/`; the recovery callback updates the password through `updateUser`.
- Registration and password recovery validate a minimum of 8 characters, one lowercase Latin letter, one uppercase Latin letter, one digit, and one supported special character. The matching Supabase Auth password policy must also be enabled in the project dashboard for server-side enforcement.
- Sign-out uses Supabase Auth `signOut`.

The username Edge Function is public by design because login precedes session creation. It has `verify_jwt = false`, restricts browser CORS to `https://ai-sistem.ru`, uses a publishable key for Auth password verification, and keeps its secret key in the Edge Function environment. It returns a generic invalid-credentials response for unknown usernames and incorrect passwords. Supabase Auth's password endpoint applies its own rate limits.

The browser client uses the project's public URL and publishable key only. No secret/service-role key is present in website code.

### Scope boundary

The `account_usernames` mapping is not a full application profile system. This implementation does not add profile attributes, role assignments, product permissions, subscriptions, server-side page protection, or a general-purpose private API. A valid browser session does not automatically authorize access to future application data.

Required project URL and SMTP configuration is documented in [authentication.md](authentication.md). Email confirmation, username login, password recovery, and all session flows must be tested on the live domain before authentication is described as production-verified.

## 6. Current capability boundary

The public site provides the product landing page for the two directions, a compact navigation drawer with Home, planned tariff/settings entries, session-dependent profile visibility, and Supabase sign-in/sign-out controls, an introductory documentation page, Supabase account registration/sign-in by email or username, and a live spot-market ticker for BTC/USDT and ETH/USDT.

The drawer reads the current Supabase session on page load and listens for Auth state changes. Signed-out visitors see `Авторизация`; authenticated visitors see `Профиль` and `Выйти`. The profile, tariff, and settings entries are intentionally disabled and marked `СКОРО`; they do not imply that profile pages, subscriptions, settings, or payment functions exist. The profile entry is a visual placeholder only and does not provide authorization or a protected route. Secondary navigation includes `/docs/`, the Instagram, Telegram, YouTube, Threads, and GitHub destinations, plus the Raymondovich ecosystem link; external destinations open in a new tab. The ticker reads public Bybit V5 data directly in the visitor's browser; its signal, strategy code, AI-expert, task-counter, and BACKTEST → DEMO → LIVE blocks are illustrative visuals, not connected product operations.

The market ticker is a read-only display of public Bybit spot market data. It does not connect to a trading account, submit orders, generate actual trading signals, or provide strategy execution. Its signal, strategy, AI-expert, task-counter, and pipeline elements are demonstrations only. No private exchange integration, futures signal delivery, demo or real-account trading, AI expert execution, task orchestration, application profile system, roles, subscriptions, or payment functionality is implemented in this repository.

## 7. Hosting and security

GitHub Pages deployment, custom-domain configuration, DNS, and HTTPS are independent states. Do not change hosting or DNS settings without explicit authorization.

The landing-page ticker connects directly to Bybit public endpoints from the visitor's browser: WebSocket `wss://stream.bybit.com/v5/public/spot` and REST `https://api.bybit.com/v5/market/kline`. No API key is required. If a Content-Security-Policy is introduced, its `connect-src` directive must allow both origins (for example: `connect-src 'self' wss://stream.bybit.com https://api.bybit.com;`). No CSP declaration was found in the repository source at the time of this change; response headers supplied outside the repository have not been independently checked. The component pauses its socket and animation when off-screen or when the tab is inactive, and does not connect when reduced motion is requested. Bybit availability remains dependent on the visitor's network and regional access; no proxy or alternative provider is configured.

The browser may contain only the Supabase publishable key. Never expose a secret key, service-role key, database password, or Supabase access token. The username mapping table must remain inaccessible to browser roles. When additional application data is introduced, define grants and Row Level Security policies before exposing tables. Do not use user-editable Auth metadata for authorization decisions.

## 8. Architecture change process

When implementation materially changes:
1. Update this document.
2. Update `docs/ai-system/audit-findings.md`.
3. Update the root README status.
4. Add a dated history entry for significant milestones.
5. Verify claims against the actual repository and available checks.


## Language support

The static website supports Russian (`ru`, default) and English (`en`). A language toggle is included in the header of the landing, authentication, password-recovery, and documentation pages. The selection is stored in browser `localStorage` under `ai-sistem-language` and applied without a page reload. The dependency-free `scripts/i18n.js` uses Russian source strings as canonical values and keeps each text node's and supported attribute's original value separately. It does not construct an automatic reverse dictionary. A `MutationObserver` captures interface-script updates to text nodes and the supported attributes (`aria-label`, `placeholder`, `title`, and meta `content`) before translating them. This covers dynamic auth messages, mode-dependent labels/placeholders, password visibility labels, and the landing menu label. Metadata descriptions and page titles are included in the dictionary. This is a client-side presentation preference and does not change account data, URLs, or server-side behavior. Russian remains the source and fallback language for strings not yet translated. Browser-level interaction and cross-browser behavior still require explicit testing.
