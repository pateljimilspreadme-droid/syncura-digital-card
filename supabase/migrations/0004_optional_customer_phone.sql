-- ============================================================================
-- Syncura Digital Card - Make Internal Customer Contact Phone Optional
-- ============================================================================
-- Metadata-only DDL change; existing customer rows remain unaffected.
-- ============================================================================

ALTER TABLE public.customers
  ALTER COLUMN phone DROP NOT NULL;
