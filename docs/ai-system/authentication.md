# AI-SISTEM — Authentication

**Status:** Supabase Auth supports registration and sign-in by email or username.  
**Supabase project:** AI-SISTEM.ru  
**Project reference:** `vyrbjbmxtqahtwmnulmu`  
**Region:** EU West (Ireland), `eu-west-1`  
**Public site:** `https://ai-sistem.ru`

## Implemented flows

The `/auth/` page uses Supabase Auth from the browser through a pinned `@supabase/supabase-js` ESM build.

- Registration with full name, unique username, email, password, and password confirmation.
- Email confirmation redirect to `https://ai-sistem.ru/auth/`.
- Sign-in with either email + password or username + password.
- Persistent browser session and automatic token refresh through the Supabase client.
- Password reset starts on the separate `/auth/recovery/` page, where an email address is required; the email link returns to `/auth/` for the new-password form.
- Sign-out.
- Show/hide controls for password, password confirmation, and recovery password fields.
- New registration and password recovery require at least 8 characters, including at least one lowercase Latin letter, one uppercase Latin letter, one digit, and one supported special character.

## Username rules and storage

A username is required during new account registration.

- Length: 3–30 characters.
- Allowed characters: lowercase Latin letters, digits, dot, hyphen, underscore.
- First character must be a Latin letter or digit.
- Usernames are normalized to lowercase and unique.

The `public.account_usernames` table maps each Supabase Auth user ID to one unique username. RLS is enabled, and browser roles `anon` and `authenticated` have no table privileges or policies. The table is read by the server-side username sign-in function using a Supabase secret key. A database trigger creates the mapping from the username supplied in Auth signup metadata.

Auth metadata is user-editable and is not used as the authoritative login registry or as an authorization source. The database mapping is the canonical username record.

Accounts created before username registration was deployed do not automatically receive a username. They can continue signing in with email; a separate username assignment flow would be needed to add a login to those accounts.

## Username sign-in function

The public website calls the Supabase Edge Function `username-sign-in` only when the sign-in identifier is not an email address.

The function:
1. Validates and normalizes the username.
2. Resolves the username to an Auth user ID through the protected mapping table.
3. Retrieves the Auth email server-side.
4. Submits the supplied password to the Supabase Auth password-token endpoint.
5. Returns the resulting session to the browser, which stores it through `supabase.auth.setSession`.

The function is configured with `verify_jwt = false` because login happens before a user session exists. It is an intentionally public authentication endpoint. It accepts browser requests only from `https://ai-sistem.ru`, uses the publishable key for the password-token request, and keeps the secret key on the server. Unknown usernames and incorrect passwords return the same authentication error. Supabase Auth's password endpoint continues to enforce its own rate limits.

The Edge Function reads the default `SUPABASE_SECRET_KEYS` and `SUPABASE_PUBLISHABLE_KEYS` environment values, with legacy environment-variable fallbacks. No secret key is stored in this repository or exposed to the browser.

## Supabase client configuration

The shared browser client configuration is in `scripts/supabase-client.js`; both `scripts/auth.js` and `scripts/password-recovery.js` import the same client, project URL, publishable key, and recovery redirect. The publishable key is intended for public clients; it is not a secret. Never put a secret key, legacy service-role key, database password, or Supabase access token in website files.

## Password strength policy

The browser validates password rules before signup and password recovery. Supabase Auth must enforce the same policy server-side; otherwise direct Auth API requests can bypass browser checks. In the project dashboard, open **Authentication → Sign In / Providers → Email** and set:

- Minimum password length: `8`.
- Password requirements: **Lowercase, uppercase, numbers, and symbols**.

The browser validator accepts Supabase's documented special-character set. Supabase Auth remains the authoritative enforcement point. Strengthening the project policy can affect sign-in for existing accounts whose current passwords do not meet the new requirements; review Supabase behavior before enabling it for existing users.

## Required Supabase Dashboard configuration

1. **Authentication → URL Configuration**
   - Site URL: `https://ai-sistem.ru`
   - Redirect URL allow list: `https://ai-sistem.ru/auth/`
2. **Authentication → Sign In / Providers → Email**
   - Email provider enabled.
   - Email confirmation enabled for public registration.
3. **Authentication → SMTP Settings**
   - Configure and verify a production SMTP provider before opening registration to the public.

## Security and scope limitations

- The website is static; authentication runs in the browser, with username resolution handled by one Supabase Edge Function.
- The publishable key is public by design. The secret key is used only by the Edge Function.
- The username mapping table has RLS enabled and no browser-role grants or policies.
- Do not use user-editable Auth metadata as an authorization source.
- No application profile table, role assignments, product permissions, subscriptions, server-side page protection, or general-purpose private API are implemented.
- A successful sign-in proves identity to the browser client; it does not grant access to future private product functionality until authorization rules and protected data services are implemented.
- Email delivery, confirmation, username sign-in, password recovery, and real-user registration must be tested on the deployed domain.

## Verification checklist

- [ ] Site URL and exact redirect URL are configured in Supabase.
- [ ] Email provider is enabled and confirmation is enabled.
- [ ] Production SMTP is configured and verified.
- [ ] New registration creates an Auth user and a unique username mapping.
- [ ] Duplicate usernames are rejected.
- [ ] Email confirmation returns to `/auth/`.
- [ ] Sign-in works with both email and username.
- [ ] Session survives a page reload.
- [ ] Password visibility controls work by mouse and keyboard.
- [ ] The `/auth/recovery/` page requires a valid email address before sending a reset request.
- [ ] Password reset email returns to `/auth/`, and password update succeeds.
- [ ] Sign-out clears the local session.
