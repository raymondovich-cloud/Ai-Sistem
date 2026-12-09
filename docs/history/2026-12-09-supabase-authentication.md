# 2026-12-09 — Initial Supabase authentication

## Change

The public AI-SISTEM website's informational authorization page was replaced with an initial email/password authentication interface connected to the dedicated Supabase project.

## Implemented

- Registration with email, password, and full name.
- Email confirmation redirect.
- Email/password sign-in.
- Persistent browser session and automatic token refresh through Supabase JS.
- Password reset request and recovery password update.
- Sign-out.
- Supabase client uses only the project's public URL and publishable key.

No application profile tables, role system, RLS policies, private product routes, or server-side API were introduced. Authentication is not equivalent to authorization for future product data.

## External configuration still required

The Supabase Dashboard must have the production Site URL and exact redirect URL configured. Production SMTP must be configured before public use. These settings and real email delivery must be verified independently.

## Verification

Repository checks and GitHub Actions results are recorded in the associated pull request and its workflow run. Real registration, email confirmation, password recovery, and session behavior require end-to-end testing on the deployed domain after the Dashboard configuration is complete.
