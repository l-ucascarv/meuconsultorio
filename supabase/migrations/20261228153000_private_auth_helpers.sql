-- Move authorization helpers out of PostgREST's exposed public schema.
-- Existing RLS policies retain their function OID dependencies after ALTER FUNCTION SET SCHEMA.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated;

ALTER FUNCTION public.has_role(uuid, public.app_role) SET SCHEMA private;
ALTER FUNCTION private.has_role(uuid, public.app_role) SET search_path = '';
REVOKE ALL ON FUNCTION private.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.has_role(uuid, public.app_role) TO authenticated;

ALTER FUNCTION public.has_active_subscription(uuid) SET SCHEMA private;
ALTER FUNCTION private.has_active_subscription(uuid) SET search_path = '';
REVOKE ALL ON FUNCTION private.has_active_subscription(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.has_active_subscription(uuid) TO authenticated;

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
  is_admin := COALESCE(private.has_role((SELECT auth.uid()), 'admin'::public.app_role), false);
  IF trusted_server OR is_admin THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.subscription_status := CASE WHEN NEW.subscription_status = 'trial'::public.subscription_status THEN 'trial'::public.subscription_status ELSE 'pending'::public.subscription_status END;
    NEW.subscription_plan := NULL;
    RETURN NEW;
  END IF;
  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.subscription_status IS DISTINCT FROM OLD.subscription_status
     OR NEW.subscription_plan IS DISTINCT FROM OLD.subscription_plan
     OR (NEW.must_change_password IS DISTINCT FROM OLD.must_change_password
         AND NOT (OLD.must_change_password = TRUE AND NEW.must_change_password = FALSE)) THEN
    RAISE EXCEPTION 'Campos de segurança do perfil só podem ser alterados pelo servidor.'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.protect_profile_security_fields() FROM PUBLIC, anon, authenticated;
