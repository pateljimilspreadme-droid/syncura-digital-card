-- ============================================================================
-- Syncura Digital Card - Table Privileges for Supabase Roles (anon/authenticated)
-- ============================================================================
-- RLS policies control row-level access, while PostgreSQL table-level GRANTs
-- are required for PostgREST roles (`anon`, `authenticated`) to query tables.
-- ============================================================================

-- admin_users: authenticated admins can read; no anon access.
GRANT SELECT ON public.admin_users TO authenticated;

-- customers: authenticated admins have CRUD (enforced by RLS); no anon access.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customers TO authenticated;

-- digital_cards: anon can SELECT (RLS restricts to status = 'published');
-- authenticated has CRUD (RLS restricts mutations and non-published reads to admins).
GRANT SELECT ON public.digital_cards TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.digital_cards TO authenticated;

-- card_media: anon can SELECT (RLS restricts to published parent cards);
-- authenticated has CRUD (RLS restricts mutations to active admins).
GRANT SELECT ON public.card_media TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.card_media TO authenticated;
