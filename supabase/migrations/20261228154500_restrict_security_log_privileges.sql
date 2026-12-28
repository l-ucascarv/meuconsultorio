REVOKE ALL ON TABLE public.security_events FROM authenticated;
GRANT SELECT, INSERT ON TABLE public.security_events TO authenticated;
GRANT ALL ON TABLE public.security_events TO service_role;
