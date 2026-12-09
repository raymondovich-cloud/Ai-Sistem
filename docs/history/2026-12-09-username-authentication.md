# 2026-12-09 — Username authentication and password visibility

## Change

The AI-SISTEM account page was extended to support usernames in addition to email addresses and to let users reveal or hide password input.

## Implemented

- Registration now requires a unique username alongside name, email, and password.
- Usernames are normalized to lowercase and constrained to 3–30 Latin letters, digits, dots, hyphens, and underscores.
- A protected database mapping links the username to the Supabase Auth user ID.
- A database trigger creates the mapping during Auth signup.
- A Supabase Edge Function resolves a username to the Auth identity and authenticates the supplied password without exposing the email lookup to the browser.
- Sign-in continues to accept email + password.
- Password, password confirmation, and recovery password fields have accessible show/hide controls.
- Documentation was updated for the new authentication architecture and its limitations.

## Compatibility and limitations

Accounts created before this change do not automatically receive a username and continue to sign in by email. A username assignment flow for existing accounts is separate work.

The username Edge Function is intentionally public because authentication occurs before a session exists. It uses a server-side Supabase secret key, keeps browser access to the username mapping disabled, and returns a generic invalid-credentials response for unknown usernames and incorrect passwords.

## Verification

The Supabase database migration and Edge Function deployment must be verified independently. Browser registration, duplicate-username rejection, email and username sign-in, session persistence, password visibility, recovery, and sign-out still require end-to-end testing on the deployed domain.
