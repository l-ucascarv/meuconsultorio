-- Security hardening for Meu Consultório.
-- Existing row ownership policies and RLS remain in place; this migration
-- narrows helper-function execution and protects server-managed profile fields.

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT _user_id IS NOT NULL
     AND _user_id = (SELECT auth.uid())
     AND EXISTS (
       SELECT 1
       FROM public.user_roles ur
       WHERE ur.user_id = _user_id
         AND ur.role = _role
     );
$$;

CREATE OR REPLACE FUNCTION public.has_active_subscription(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT _user_id IS NOT NULL
     AND _user_id = (SELECT auth.uid())
     AND (
       EXISTS (
         SELECT 1
         FROM public.subscriptions s
         WHERE s.user_id = _user_id
           AND (
             (s.status IN ('active', 'trialing', 'past_due')
               AND (s.current_period_end IS NULL OR s.current_period_end > now()))
             OR (s.status = 'canceled'
               AND s.current_period_end IS NOT NULL
               AND s.current_period_end > now())
           )
       )
       OR EXISTS (
         SELECT 1
         FROM public.profiles p
         WHERE p.user_id = _user_id
           AND p.subscription_status IN ('active', 'trial')
       )
     );
$$;

-- Authorization helpers are only callable by authenticated users, and can
-- only answer questions about the caller's own account.
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
REVOKE ALL ON FUNCTION public.has_active_subscription(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_active_subscription(uuid) TO authenticated;

-- This event-trigger function is infrastructure-only, never an API endpoint.
REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;

-- Keep the public profile lookup intentionally available for public booking,
-- but use an empty search_path and fully qualified object references.
CREATE OR REPLACE FUNCTION public.get_profile_by_slug(p_slug text)
RETURNS TABLE(id uuid, user_id uuid, name text, slug text, crp text, specialty text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_slug IS NULL OR length(p_slug) > 100 OR p_slug !~ '^[a-z0-9-]+$' THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT p.id, p.user_id, p.name, p.slug, p.crp, p.specialty
  FROM public.profiles p
  WHERE p.slug = p_slug
  LIMIT 1;
END;
$$;
REVOKE ALL ON FUNCTION public.get_profile_by_slug(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_profile_by_slug(text) TO anon, authenticated;

-- Prevent clients from forging ownership or changing billing/access flags.
-- Trusted service-role webhooks and users with the database admin role remain
-- able to synchronize these fields.
CREATE OR REPLACE FUNCTION public.protect_profile_security_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  trusted_server boolean;
  is_admin boolean;
BEGIN
  trusted_server :=
    COALESCE(current_setting('request.jwt.claim.role', true), '') = 'service_role';
  is_admin := COALESCE(public.has_role((SELECT auth.uid()), 'admin'::public.app_role), false);

  IF NOT trusted_server AND NOT is_admin THEN
    IF NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.subscription_status IS DISTINCT FROM OLD.subscription_status
       OR NEW.subscription_plan IS DISTINCT FROM OLD.subscription_plan
       OR (NEW.must_change_password IS DISTINCT FROM OLD.must_change_password
         AND NOT (OLD.must_change_password = TRUE AND NEW.must_change_password = FALSE)) THEN
      RAISE EXCEPTION 'Campos de segurança do perfil só podem ser alterados pelo servidor.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_security_fields ON public.profiles;
CREATE TRIGGER protect_profile_security_fields
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.protect_profile_security_fields();

REVOKE ALL ON FUNCTION public.protect_profile_security_fields() FROM PUBLIC, anon, authenticated;

-- The existing no-op auth trigger does not need a mutable search path.
ALTER FUNCTION public.handle_new_user() SET search_path = '';

-- Prevent privilege escalation through self-created profiles.
-- Regular users may create their own profile, but cannot grant themselves
-- an active/trial subscription, choose a paid plan, or disable forced password change.
CREATE OR REPLACE FUNCTION public.protect_profile_security_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  trusted_server boolean;
  is_admin boolean;
BEGIN
  trusted_server :=
    COALESCE(current_setting('request.jwt.claim.role', true), '') = 'service_role';
  is_admin := COALESCE(public.has_role((SELECT auth.uid()), 'admin'::public.app_role), false);

  IF trusted_server OR is_admin THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.subscription_status := 'pending'::public.subscription_status;
    NEW.subscription_plan := NULL;
    NEW.must_change_password := TRUE;
    RETURN NEW;
  END IF;

  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.subscription_status IS DISTINCT FROM OLD.subscription_status
     OR NEW.subscription_plan IS DISTINCT FROM OLD.subscription_plan
     OR NEW.must_change_password IS DISTINCT FROM OLD.must_change_password THEN
    RAISE EXCEPTION 'Campos de segurança do perfil só podem ser alterados pelo servidor.'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_security_fields ON public.profiles;
CREATE TRIGGER protect_profile_security_fields
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.protect_profile_security_fields();

REVOKE ALL ON FUNCTION public.protect_profile_security_fields() FROM PUBLIC, anon, authenticated;
