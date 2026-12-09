# AI-SISTEM — Authentication

**Status:** Initial email/password authentication is implemented in the public website.  
**Supabase project:** AI-SISTEM.ru  
**Project reference:** `vyrbjbmxtqahtwmnulmu`  
**Region:** EU West (Ireland), `eu-west-1`  
**Public site:** `https://ai-sistem.ru`

## Implemented scope

The `/auth/` page uses Supabase Auth from the browser through a pinned `@supabase/supabase-js` ESM build.

Implemented flows:

- Email/password registration.
- Optional full name stored in Supabase Auth user metadata.
- Email confirmation redirect to `https://ai-sistem.ru/auth/`.
- Email/password sign-in.
- Persistent browser session and automatic token refresh through the Supabase client.
- Password reset email and password update after the recovery link is opened.
- Sign-out.

Supabase Auth stores credentials and identities in its managed `auth` schema. This milestone does not create application profile tables, roles, authorization policies, or private product routes.

## Supabase client configuration

The browser client uses the project's public URL and publishable key. A publishable key is intended for use in public clients; it is not a secret. Never put a secret key, legacy service-role key, database password, or Supabase access token in website files.

Client configuration is in `scripts/auth.js`. The SDK version is pinned to avoid an unbounded CDN dependency.

## Required Supabase Dashboard configuration

Open the AI-SISTEM.ru project and configure:

1. **Authentication → URL Configuration**
   - Site URL: `https://ai-sistem.ru`
   - Redirect URL allow list: `https://ai-sistem.ru/auth/`
2. **Authentication → Sign In / Providers → Email**
   - Confirm that Email provider is enabled.
   - Keep email confirmation enabled for public registration.
3. **Authentication → SMTP Settings**
   - Configure a production SMTP provider before opening registration to the public. The default email service is rate-limited and is not intended for production delivery.

The redirect URL must match the URL passed by the browser client. If a separate preview or local development origin is used, add only that exact origin/path to the allow list.

## Security and scope limitations

- The website is static and the authentication client runs in the browser.
- The publishable key is public by design. Security must be enforced by Supabase Auth and, when application data is added, by database grants and Row Level Security policies.
- Do not use user-editable Auth metadata as an authorization source.
- No application database tables, profile records, roles, subscriptions, privileged API, or server-side session validation are implemented in this milestone.
- A successful sign-in proves identity to the browser client; it does not grant access to future private product functionality until authorization rules and protected data services are implemented.
- Email delivery, confirmation, password recovery, and real-user registration must be tested on the deployed domain after the Dashboard URL and SMTP settings are configured.

## Verification checklist

- [ ] Site URL and exact redirect URL are configured in Supabase.
- [ ] Email provider is enabled and confirmation is enabled.
- [ ] Production SMTP is configured and verified.
- [ ] Registration with a new test email creates a user in Supabase Auth.
- [ ] Confirmation email returns the browser to `/auth/` and establishes a session.
- [ ] Sign-in works after confirmation.
- [ ] Session survives a page reload.
- [ ] Password reset email returns to the recovery flow and password update succeeds.
- [ ] Sign-out clears the local session.
