# Security operations

## Secrets and environment variables
- Never commit `.env`, `.env.local`, service-role keys, secret API keys, database passwords, or signing secrets.
- The browser may contain only the Supabase project URL and a publishable key (`sb_publishable_...`). These are public identifiers, not authorization controls.
- Store server credentials in Supabase Edge Function secrets / deployment secrets. Never prefix a server secret with `VITE_`.
- If a credential was ever committed, rotate it at its provider. Removing it from the latest commit does not remove it from Git history or invalidate it.

## Database access
- RLS must remain enabled on every exposed table in `public`.
- User-owned rows must have policies that compare `user_id` with `auth.uid()`; UPDATE policies must retain ownership in both USING and WITH CHECK.
- Never authorize from user-editable user metadata.
- Do not expose `service_role` to browsers.
- Public profile lookup is intentionally limited to fields used by the public booking flow.

## Authentication
- Supabase Auth owns password hashing and verification. Do not implement or store application password hashes.
- Enable leaked-password protection, CAPTCHA, and tune auth endpoint rate limits in Supabase Dashboard > Authentication.
- The SPA currently stores its session in sessionStorage, not cookies. Cookie flags (HttpOnly, Secure, SameSite) apply only if the app is moved to a server-managed cookie session.

## Sensitive clinical data
- Supabase provides encryption in transit and at rest at the platform layer. Application-level field encryption needs a managed key lifecycle and a compatible server-side read/write path; do not put encryption keys in VITE_ variables or the browser.
- Treat clinical notes, anamnesis, reports, patient files, and contact details as sensitive data. Do not write their contents to logs.

## Uploads and transport
- Patient documents must use a private Storage bucket with per-user object policies, strict MIME allowlists, and size limits.
- Enforce HTTPS at the hosting/CDN layer. Apply security headers at the actual production host; repository header files are honored only by hosts that support that format.
