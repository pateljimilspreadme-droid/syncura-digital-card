-- ============================================================================
-- Syncura Digital Card - Phase 1 Initial Schema
-- ============================================================================
-- Notes:
-- 1. Public vs Private Separation:
--    - `customers` holds private business/contact records and is strictly
--      restricted to active admins.
--    - `digital_cards` and `card_media` expose ONLY `published` public profile
--      data to anonymous visitors.
-- 2. Storage Bucket Security Note:
--    - When creating the `card-media` bucket in Phase 3, note that a PUBLIC
--      Supabase Storage bucket makes any object URL publicly accessible to
--      anyone who knows the URL. Public bucket policies do NOT restrict access
--      to published cards only.
-- 3. Backups:
--    - Automated backup availability depends on your selected Supabase plan
--      (check your project subscription tier; do not assume daily backups are
--      enabled by default on all plans).
-- ============================================================================

-- Enable pgcrypto if not already enabled (for gen_random_uuid)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Tables
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  business_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  business_category TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.digital_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  template_key TEXT NOT NULL DEFAULT 'professional',
  profile_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft',
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT digital_cards_status_check
    CHECK (status IN ('draft', 'published', 'suspended')),
  CONSTRAINT digital_cards_slug_format_check
    CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

CREATE TABLE IF NOT EXISTS public.card_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id UUID NOT NULL REFERENCES public.digital_cards(id) ON DELETE CASCADE,
  image_path TEXT NOT NULL,
  media_type TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT card_media_type_check
    CHECK (media_type IN ('logo', 'cover', 'gallery', 'product'))
);

-- ----------------------------------------------------------------------------
-- 2. Indexes
-- ----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_customers_category
  ON public.customers (business_category);

CREATE INDEX IF NOT EXISTS idx_digital_cards_customer_id
  ON public.digital_cards (customer_id);

CREATE INDEX IF NOT EXISTS idx_digital_cards_status
  ON public.digital_cards (status);

CREATE INDEX IF NOT EXISTS idx_card_media_card_sort
  ON public.card_media (card_id, sort_order);

-- ----------------------------------------------------------------------------
-- 3. Updated-At Trigger
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_customers_updated_at ON public.customers;
CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_digital_cards_updated_at ON public.digital_cards;
CREATE TRIGGER trg_digital_cards_updated_at
  BEFORE UPDATE ON public.digital_cards
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Admin Authorization Helper (Prevents RLS Recursion)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE id = auth.uid()
      AND is_active = true
  );
$$;

REVOKE ALL ON FUNCTION public.is_active_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_admin() TO authenticated;

-- ----------------------------------------------------------------------------
-- 5. Row Level Security (RLS)
-- ----------------------------------------------------------------------------

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digital_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.card_media ENABLE ROW LEVEL SECURITY;

-- admin_users: active admins can read admin records; mutations happen via
-- Supabase SQL / service role only.
DROP POLICY IF EXISTS "Admins can view admin_users" ON public.admin_users;
CREATE POLICY "Admins can view admin_users"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

-- customers: private customer records, strictly active admins only.
DROP POLICY IF EXISTS "Admins have full access to customers" ON public.customers;
CREATE POLICY "Admins have full access to customers"
  ON public.customers
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- digital_cards: active admins have full access; public can read ONLY published cards.
DROP POLICY IF EXISTS "Admins have full access to digital_cards" ON public.digital_cards;
CREATE POLICY "Admins have full access to digital_cards"
  ON public.digital_cards
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Public can view published digital_cards" ON public.digital_cards;
CREATE POLICY "Public can view published digital_cards"
  ON public.digital_cards
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

-- card_media: active admins have full access; public can read media ONLY for published cards.
DROP POLICY IF EXISTS "Admins have full access to card_media" ON public.card_media;
CREATE POLICY "Admins have full access to card_media"
  ON public.card_media
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Public can view media for published digital_cards" ON public.card_media;
CREATE POLICY "Public can view media for published digital_cards"
  ON public.card_media
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.digital_cards dc
      WHERE dc.id = card_media.card_id
        AND dc.status = 'published'
    )
  );
