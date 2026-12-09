# 2026-12-09 — Password policy and account-page cleanup

## Change

The account page now validates password strength during registration and password recovery, and no longer displays the bottom return-to-home link.

## Password requirements

- Minimum length: 8 characters.
- At least one lowercase Latin letter.
- At least one uppercase Latin letter.
- At least one digit.
- At least one supported special character.

The browser checks these requirements before signup and password update. The matching policy must also be enabled in Supabase Auth settings so direct Auth API requests are enforced server-side. The dashboard configuration and live enforcement have not yet been verified.

## Interface

- Removed the return-to-home link from `/auth/`.
- Kept the brand link in the page header as the route to the public homepage.

## Verification

Source-level checks are required for password validation, recovery validation, login compatibility, and the absence of the removed link. Live Supabase policy enforcement and browser rendering remain separate checks.
