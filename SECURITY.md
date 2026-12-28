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

## Audit log and authentication controls
- `public.security_events` is RLS-protected and append-only for authenticated clients. Users can insert and read only their own allowed event types; admins can read all; clients cannot update or delete records.
- Login attempts are authenticated and rate-limited by Supabase Auth. The former client-callable per-email lockout RPC was removed because it could be abused to lock out another user's account.
- In Supabase Dashboard, enable leaked-password protection and CAPTCHA under Authentication > Security / CAPTCHA. Review Authentication > Rate Limits for sign-in, token refresh, email, and OTP thresholds. These Auth project settings are not exposed by the connected database/GitHub tools and must be confirmed in the dashboard.
- The public `get_profile_by_slug` SECURITY DEFINER RPC is an intentional exception required by public booking and profile-slug availability checks. It has a fixed empty search_path, validates the slug, and returns only public profile fields. Do not broaden its return columns.

## Patient document storage
- The `patient-documents` bucket is private, limited to 10 MiB per object, and allows only PDF, JPEG, PNG, DOC, DOCX, and plain text MIME types.
- Object paths must begin with the authenticated owner's UUID: `<user-uuid>/<patient-id>/<file-name>`. Storage RLS grants read, upload, update, and delete only within that owner's folder.
- Do not make this bucket public or add anonymous Storage policies. MIME metadata is not a substitute for malware scanning or file-signature validation at the application layer.
