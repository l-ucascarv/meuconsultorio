-- Create the audit log table referenced by the application and Edge Functions.
-- Rows are append-only for clients; only service_role can manage server-generated events.
CREATE TABLE IF NOT EXISTS public.security_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  email text,
  event_type text NOT NULL,
  details jsonb,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT security_events_event_type_length CHECK (length(event_type) BETWEEN 1 AND 64),
  CONSTRAINT security_events_email_length CHECK (email IS NULL OR length(email) <= 320),
  CONSTRAINT security_events_user_agent_length CHECK (user_agent IS NULL OR length(user_agent) <= 255)
);

CREATE INDEX IF NOT EXISTS security_events_user_type_time
  ON public.security_events (user_id, event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS security_events_email_time
  ON public.security_events (email, event_type, created_at DESC)
  WHERE email IS NOT NULL;

ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_events FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.security_events FROM PUBLIC, anon;
GRANT SELECT, INSERT ON TABLE public.security_events TO authenticated;
GRANT ALL ON TABLE public.security_events TO service_role;

DROP POLICY IF EXISTS "Users insert own events" ON public.security_events;
CREATE POLICY "Users insert own events"
  ON public.security_events FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND event_type IN (
      'login', 'logout', 'password_changed', 'mfa_enabled',
      'mfa_disabled', 'account_deleted', 'document_generated'
    )
  );

DROP POLICY IF EXISTS "Users view own events" ON public.security_events;
CREATE POLICY "Users view own events"
  ON public.security_events FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Admins view all events" ON public.security_events;
CREATE POLICY "Admins view all events"
  ON public.security_events FOR SELECT TO authenticated
  USING (public.has_role((SELECT auth.uid()), 'admin'::public.app_role));

-- No client UPDATE/DELETE policies exist by design: audit records are immutable.
