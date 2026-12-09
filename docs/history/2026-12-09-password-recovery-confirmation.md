# 2026-12-09 — Password recovery confirmation

## Change

The recovery callback on `/auth/` now has an explicit «Восстановление пароля» heading and explanatory text. The user enters the new password twice; the browser checks that both values match before calling Supabase Auth to update the password. Both fields have accessible show/hide controls.

## User flow

1. The user requests a reset link on `/auth/recovery/`.
2. The user opens the email link and returns to `/auth/`.
3. The page displays the dedicated password-recovery form rather than the ordinary sign-in form.
4. The user enters and confirms the new password.
5. The client rejects mismatched values and submits a matching password to Supabase Auth.

## Verification

Source-level review confirms the recovery panel has an explicit title, two required password inputs, confirmation validation, and shared password visibility controls. Live email-link handling and password update still require end-to-end verification on the deployed domain.
