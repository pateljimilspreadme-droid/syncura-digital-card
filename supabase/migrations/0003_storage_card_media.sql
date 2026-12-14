-- ============================================================================
-- Syncura Digital Card - Phase 3 Storage Bucket & Policies
-- ============================================================================
-- Security Note:
--   `card-media` is configured as a public bucket for this initial MVP so
--   published digital cards can load images directly. Any object URL in a
--   public bucket is readable by anyone who knows the URL; public bucket
--   policies do NOT restrict object reads to published cards only.
--   Draft and suspended card media are never rendered on public routes.
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'card-media',
  'card-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for objects in `card-media`
DROP POLICY IF EXISTS "Public can view card-media objects" ON storage.objects;
CREATE POLICY "Public can view card-media objects"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'card-media');

-- Admin-only upload, update, and delete on `card-media`
DROP POLICY IF EXISTS "Admins can upload card-media objects" ON storage.objects;
CREATE POLICY "Admins can upload card-media objects"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'card-media'
    AND public.is_active_admin()
  );

DROP POLICY IF EXISTS "Admins can update card-media objects" ON storage.objects;
CREATE POLICY "Admins can update card-media objects"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'card-media'
    AND public.is_active_admin()
  )
  WITH CHECK (
    bucket_id = 'card-media'
    AND public.is_active_admin()
  );

DROP POLICY IF EXISTS "Admins can delete card-media objects" ON storage.objects;
CREATE POLICY "Admins can delete card-media objects"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'card-media'
    AND public.is_active_admin()
  );
