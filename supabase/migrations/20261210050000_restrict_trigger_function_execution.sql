-- Trigger functions are invoked by their triggers, not exposed as RPC endpoints.
-- Remove direct execution privileges from API roles to prevent accidental calls.
revoke all on function public.handle_new_auth_user() from public, anon, authenticated, service_role;
revoke all on function public.add_campaign_owner_as_master() from public, anon, authenticated, service_role;
revoke all on function public.set_updated_at() from public, anon, authenticated, service_role;
