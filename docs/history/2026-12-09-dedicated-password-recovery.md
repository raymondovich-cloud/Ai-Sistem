# 2026-12-09 — Dedicated password recovery page

## Change

The password-reset request is now a separate page at `/auth/recovery/`. Clicking **«Забыли пароль?»** from the sign-in form navigates to this page instead of attempting a reset with whatever identifier was entered in the sign-in field.

## User flow

1. The user opens `/auth/recovery/`.
2. The page requires a valid email address; usernames cannot be submitted.
3. Supabase Auth sends the reset email and redirects the recovery link to `/auth/`.
4. The existing recovery callback displays the new-password form and updates the password through Supabase Auth.

The shared Supabase browser client configuration is now maintained in `scripts/supabase-client.js` and imported by both authentication entry points.

## Verification

Source-level checks cover route links, required email input, shared client imports, recovery request handling, and the existing password-update callback. Live browser rendering, delivery of a reset email from the new page, and setting a new password still require end-to-end verification on the public domain.
