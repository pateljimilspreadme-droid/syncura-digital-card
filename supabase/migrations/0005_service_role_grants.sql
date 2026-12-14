-- ============================================================================
-- Syncura Digital Card - Grant Table Privileges to service_role
-- ============================================================================
-- Required when tables are created via migration roles without default
-- service_role table grants.
-- ============================================================================

GRANT ALL ON public.admin_users TO service_role;
GRANT ALL ON public.customers TO service_role;
GRANT ALL ON public.digital_cards TO service_role;
GRANT ALL ON public.card_media TO service_role;
