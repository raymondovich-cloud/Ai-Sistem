# AI-SISTEM — Implementation Audit

**Audit version:** 1.8.0  
**Last verified:** 2026-12-10  
**Scope:** Public website source, Supabase Auth integration, username sign-in backend, password-policy validation, dedicated email-only password-recovery request page, password confirmation on the recovery callback, and repository quality workflow, and public Bybit market-data ticker.

## 1. Executive summary

The repository contains a static public website with an approved monochrome design system and two product-direction descriptions. The `/auth/` page uses the dedicated Supabase project `AI-SISTEM.ru` for account registration and authentication.

New accounts can register with a unique username, email, and password. Existing email/password sign-in remains available; username/password sign-in is handled by a dedicated Supabase Edge Function. Password fields include accessible show/hide controls.

The database mapping and Edge Function are deployed to the AI-SISTEM Supabase project. Live browser sign-in, registration, and email delivery still require end-to-end testing on the public domain.

## 2. Findings

| Area | Verified source state | Assessment |
|---|---|---|
| Public landing | Root `index.html`, two product-direction descriptions | Implemented as static presentation |
| Language support | `scripts/i18n.js`, header controls on public pages | RU/EN localization; dynamic text and supported attributes retain canonical source values; no reverse dictionary |
| Language coverage | Auth messages, page metadata, navigation ARIA labels | Known missing auth translations and page descriptions added; full browser coverage remains unverified |
| Visual system | `styles/base.css`, monochrome palette | Implemented |
| Brand mark | `assets/ai-system-as-mark.svg` | Implemented |
| Navigation drawer and product carousel | `scripts/landing.js`, `scripts/menu-auth.js`, `index.html` | Compact drawer; Home, planned tariff/settings placeholders, session-dependent Profile visibility, and Auth/Sign out state switch through Supabase Auth; product carousel implemented in source |
| Live market ticker | `scripts/market-strip.js`, `index.html`, `styles/base.css` | Browser-side Bybit public spot WebSocket and REST history for BTC/USDT and ETH/USDT; read-only market display |
| Documentation page | `docs/index.html` | Introductory static page |
| Authentication UI | `auth/index.html`, `auth/recovery/index.html` | Registration, email/username sign-in, dedicated email-only password-reset request page, explicit recovery callback screen with password confirmation, password visibility and password-rule hints |
| Supabase client | `scripts/supabase-client.js` | Shared browser client uses project URL and publishable key; imported by account and recovery pages |
| Registration | Supabase Auth `signUp` with username metadata | Implemented in source; live registration not yet tested |
| Email sign-in | Supabase Auth `signInWithPassword` | Implemented in source; live credentials not tested |
| Username sign-in | `username-sign-in` Edge Function | Implemented and deployed; live browser flow not yet tested |
| Username registry | `public.account_usernames`, unique constraint, RLS enabled | Implemented; browser roles have no grants or policies |
| Username trigger | `private.handle_new_auth_user` on `auth.users` insert | Implemented |
| Session persistence | Supabase JS Auth client and `setSession` | Configured; username-login reload behavior not yet tested |
| Password policy | `scripts/auth.js` and `auth/index.html` | Client validation for signup and recovery; Supabase server-side policy still requires dashboard configuration and verification |
| Password recovery | `auth/recovery/index.html`, `scripts/password-recovery.js`, `scripts/auth.js` | Dedicated email-only request page and password-update callback with matching-password confirmation implemented; live end-to-end reset remains to be tested |
| Sign-out | Supabase Auth `signOut` | Implemented in client; live session not yet tested |
| Application profile database | No full profile table | Not implemented; username mapping is not a profile system. The menu's Profile item is a disabled, session-dependent placeholder only |
| Roles and authorization | No role model or product RLS policies | Not implemented |
| Private product routes/API | No server-side page protection or general private API | Not implemented |
| Demonstration ticker blocks | `scripts/market-strip.js` | SIGNAL, STRATEGY, AI EXPERTS, TASKS, and BACKTEST → DEMO → LIVE are visual demonstrations, not live product state |
| Crypto-market analysis | Described on landing page | Product direction; not implemented in this repository |
| Futures signals via Telegram | Described as target capability | Not implemented / availability not established |
| Demo-account strategy testing | Described as target capability | Not implemented / availability not established |
| Real-account trading | Described as target capability | Not implemented / availability not established |
| AI expert bot and task coordination | Described as target capabilities | Not implemented in this repository |
| Payments/subscriptions | Not found | Not implemented |
| Automated quality checks | `.github/scripts/check_site.py` and workflow | Six quality jobs passed in Actions run #87 (localization coverage and JavaScript syntax included); the final PR-gate job was cancelled when a newer commit superseded the run |

## 3. Navigation drawer audit

The landing-page drawer contains the agreed primary entries: Home, Tariffs and packages, Profile (visible only when a Supabase session exists), Settings, and a state-dependent Authorization / Sign out action. Tariffs, Profile, and Settings are disabled and marked `СКОРО`; no non-existent route is linked. The drawer order is Home, Tariffs and packages, Documentation, a divider, Settings, session-dependent Profile, and Authorization / Sign out, followed by a second divider and the social/resource links at the bottom (Instagram, Telegram, YouTube, Threads, GitHub, and the Raymondovich ecosystem link). Resource links use inline SVG icons. The social block is pushed to the bottom when space permits; the drawer remains vertically scrollable on short viewports. The menu-auth module reads the persisted session and listens for Supabase Auth state changes. Sign-out calls `supabase.auth.signOut()` and leaves the signed-in state intact if the request fails.

The drawer state is source-verified but has not been exercised in a real browser with authenticated and unauthenticated sessions.

## 4. Language localization audit

The localization mechanism was revised after a source-level functional audit.

- Russian strings are canonical source values. The runtime no longer creates a reverse dictionary with potentially colliding English keys.
- Original text is retained per DOM text node; supported attributes are retained per element and attribute name.
- Dynamic text-node and attribute mutations are captured before translation, allowing the interface to return to the original Russian value when the language changes back.
- English translations were added for the previously missing authentication validation/error/status messages, page descriptions, and accessible navigation labels.
- Literal escaped-newline sequences in `index.html` were replaced with actual line breaks.

**Verification boundary:** these findings are based on source inspection. The repository workflow does not execute a real browser. RU→EN→RU, EN→RU→EN, persistence after reload, Safari/Chrome rendering, and live Supabase authentication scenarios remain unverified until browser testing is run.

## 5. Supabase project

- Project: `AI-SISTEM.ru`
- Project reference: `vyrbjbmxtqahtwmnulmu`
- Region: `eu-west-1` (EU West, Ireland)
- Project status: `ACTIVE_HEALTHY`
- Browser client uses the public project URL and publishable key only.
- Username lookup uses the Edge Function's server-side secret key; no secret is stored in Git or browser code.

## 6. Required external configuration and open checks

1. Confirm the Supabase Site URL is `https://ai-sistem.ru`.
2. Confirm the exact redirect URL `https://ai-sistem.ru/auth/` is in the Auth redirect allow list.
3. Confirm Email provider is enabled and email confirmation remains enabled.
4. Configure and verify production SMTP before public registration.
5. Set Supabase Auth minimum password length to 8 and required characters to lowercase, uppercase, numbers, and symbols; verify server-side rejection of non-compliant passwords.
6. Test new registration, unique username enforcement, email confirmation, email sign-in, username sign-in, reload/session persistence, the dedicated email-only password recovery request, password update, and sign-out on the deployed domain.
7. Verify GitHub Pages deployment and public browser rendering independently.
8. Decide separately whether repository quality checks should be required for merging through branch protection/rulesets.
9. Test direct Bybit WebSocket and REST connectivity from representative visitor networks and regions; decide separately whether a proxy or alternate data provider is needed.

## 7. Confirmed limitations

- Authentication is client-side on a static GitHub Pages site, with username resolution handled by one Supabase Edge Function.
- A publishable key is public by design; the secret key is confined to the Edge Function environment.
- The username registry is protected by RLS and has no browser-role grants or policies.
- Auth user metadata is not an authorization source.
- Accounts created before username registration was deployed do not automatically have a username mapping and can continue to use email.
- No full application profile, roles, permissions, protected routes, subscriptions, or product data API are implemented.
- The Bybit ticker uses public endpoints directly from the visitor's browser. Availability may vary by network or region; there is no proxy or alternate data provider. The component shows `CONNECTING` instead of simulated prices in production when live data is unavailable.
- The ticker's signal, strategy, AI-expert, task-counter, and pipeline blocks are illustrative only; they do not represent actual AI jobs, trading signals, or execution stages.
- No Content-Security-Policy declaration was found in repository source, and the Cloudflare zone has no response-header transform ruleset. The live HTTP response header was not independently inspected.
- A successful authentication does not grant authorization to future product data.
- The automated CSS check is not a full CSS parser; the secret scan is pattern-based.
- Repository source checks do not prove successful email delivery or live authentication.

## 8. Open work

1. Complete Supabase Auth URL and SMTP configuration.
2. Run end-to-end registration and authentication tests, including username sign-in, on the deployed domain.
3. Define a username assignment flow for existing accounts if required.
4. Define profile data, roles, authorization rules, and RLS only when the corresponding user-facing functionality is specified.
5. Independently verify the Pages deployment and public rendering.

## 9. Audit maintenance

Update this file when implementation, architecture, security boundaries, or deployment evidence materially changes. Keep historical details in `docs/history/`.
