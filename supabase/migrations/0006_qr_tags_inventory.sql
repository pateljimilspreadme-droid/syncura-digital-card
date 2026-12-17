-- ============================================================================
-- Syncura Digital Card - Bulk Pre-Printed QR Tags Inventory & Activation
-- ============================================================================
-- Adds `qr_tags` table to track pre-printed physical QR stickers (e.g. SYN-0001)
-- and an atomic SECURITY DEFINER RPC `activate_qr_tag` for one-time public
-- first-scan activation when a tag is `unassigned`.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.qr_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tag_code text NOT NULL UNIQUE CHECK (tag_code ~ '^[A-Z0-9][A-Z0-9-]{2,31}$'),
  batch_name text NOT NULL DEFAULT 'Default Batch',
  partner_name text,
  status text NOT NULL DEFAULT 'unassigned' CHECK (status IN ('unassigned', 'active', 'disabled')),
  digital_card_id uuid REFERENCES public.digital_cards(id) ON DELETE SET NULL,
  activated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_qr_tags_status ON public.qr_tags (status);
CREATE INDEX IF NOT EXISTS idx_qr_tags_batch_name ON public.qr_tags (batch_name);
CREATE INDEX IF NOT EXISTS idx_qr_tags_digital_card_id ON public.qr_tags (digital_card_id);

DROP TRIGGER IF EXISTS set_qr_tags_updated_at ON public.qr_tags;
CREATE TRIGGER set_qr_tags_updated_at
  BEFORE UPDATE ON public.qr_tags
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.qr_tags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin full access on qr_tags" ON public.qr_tags;
CREATE POLICY "Admin full access on qr_tags"
  ON public.qr_tags
  FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Public read qr_tags" ON public.qr_tags;
CREATE POLICY "Public read qr_tags"
  ON public.qr_tags
  FOR SELECT
  TO anon, authenticated
  USING (true);

GRANT SELECT ON public.qr_tags TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.qr_tags TO authenticated;
GRANT ALL ON public.qr_tags TO service_role;

-- ============================================================================
-- Atomic one-time activation function for unassigned QR tags
-- ============================================================================
CREATE OR REPLACE FUNCTION public.activate_qr_tag(
  p_tag_code text,
  p_owner_name text,
  p_vehicle_number text,
  p_public_phone text,
  p_whatsapp text DEFAULT NULL,
  p_emergency_phone text DEFAULT NULL,
  p_vehicle_model text DEFAULT NULL,
  p_parking_note text DEFAULT NULL
)
RETURNS TABLE (
  digital_card_id uuid,
  slug text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tag public.qr_tags%ROWTYPE;
  v_tag_code text;
  v_owner_name text;
  v_vehicle_number text;
  v_phone text;
  v_base_slug text;
  v_slug text;
  v_customer_id uuid;
  v_card_id uuid;
  v_profile_data jsonb;
BEGIN
  v_tag_code := upper(trim(coalesce(p_tag_code, '')));
  v_owner_name := trim(coalesce(p_owner_name, ''));
  v_vehicle_number := upper(regexp_replace(trim(coalesce(p_vehicle_number, '')), '\s+', '', 'g'));
  v_phone := trim(coalesce(p_public_phone, ''));

  IF v_tag_code = '' OR v_owner_name = '' OR v_vehicle_number = '' OR v_phone = '' THEN
    RAISE EXCEPTION 'Required fields are missing for tag activation.';
  END IF;

  -- Lock the exact tag row to guarantee one-time atomic activation.
  SELECT *
  INTO v_tag
  FROM public.qr_tags
  WHERE tag_code = v_tag_code
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'QR tag % was not found.', v_tag_code;
  END IF;

  IF v_tag.status <> 'unassigned' OR v_tag.digital_card_id IS NOT NULL THEN
    RAISE EXCEPTION 'QR tag % has already been activated or is disabled.', v_tag_code;
  END IF;

  v_base_slug := 'tag-' || lower(regexp_replace(v_tag_code, '[^a-zA-Z0-9]+', '-', 'g'));
  v_slug := v_base_slug;

  IF EXISTS (SELECT 1 FROM public.digital_cards dc WHERE dc.slug = v_slug) THEN
    v_slug := v_base_slug || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);
  END IF;

  INSERT INTO public.customers (
    customer_name,
    business_name,
    phone,
    business_category
  )
  VALUES (
    v_owner_name,
    v_owner_name,
    v_phone,
    'parking'
  )
  RETURNING id INTO v_customer_id;

  v_profile_data := jsonb_strip_nulls(
    jsonb_build_object(
      'business_name', v_owner_name,
      'owner_name', v_owner_name,
      'vehicle_number', v_vehicle_number,
      'vehicle_model', nullif(trim(coalesce(p_vehicle_model, '')), ''),
      'public_phone', v_phone,
      'whatsapp', nullif(trim(coalesce(p_whatsapp, '')), ''),
      'emergency_phone', nullif(trim(coalesce(p_emergency_phone, '')), ''),
      'parking_note', nullif(trim(coalesce(p_parking_note, '')), '')
    )
  );

  INSERT INTO public.digital_cards (
    customer_id,
    slug,
    template_key,
    profile_data,
    status,
    published_at
  )
  VALUES (
    v_customer_id,
    v_slug,
    'parking',
    v_profile_data,
    'published',
    now()
  )
  RETURNING id INTO v_card_id;

  UPDATE public.qr_tags
  SET
    status = 'active',
    digital_card_id = v_card_id,
    activated_at = now()
  WHERE id = v_tag.id
    AND status = 'unassigned';

  RETURN QUERY SELECT v_card_id, v_slug;
END;
$$;

GRANT EXECUTE ON FUNCTION public.activate_qr_tag(
  text, text, text, text, text, text, text, text
) TO anon, authenticated;
