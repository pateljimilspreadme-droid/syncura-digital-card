# Syncura Digital Card — Project Status

**Last Updated:** 2026-12-17  
**Current Stage:** Deployed on `https://qr.syncurasolution.com` with Bulk Pre-Printed QR Tags & First-Scan Activation (pending `0006_qr_tags_inventory.sql` execution in Supabase)

---

## 1. Completed Phases

- **Phase 1 — Project Setup & Authentication:** Next.js 16 App Router, TypeScript, Tailwind CSS, Supabase SSR auth (`src/proxy.ts` + `requireAdmin()`), `admin_users` & `is_active_admin()` RLS, Admin Login/Logout, Dashboard overview.
- **Phase 2 — Customer & Digital Card Management:** Customer listing with search, category filter, status filter; Add/Edit customer & card forms; Shop, PG, and Professional category support; Draft/Published/Suspended status controls; Zod validation; optional internal `customers.phone`.
- **Phase 3 — Public Digital Card Experience:** Public `/[slug]` route (published-only), Admin Preview (`/admin/customers/[id]/preview`), Supabase Storage `card-media` integration with safe logo/cover replacement, Shop/PG/Professional templates, Front/Back visiting card switcher, Call/WhatsApp/Email/Website/Directions/Share actions, and `.vcf` vCard download (`/api/cards/[slug]/vcard`).
- **Phase 4 — QR Code Generation & Management:** Protected `/admin/customers/[id]/qr` page generating high-contrast PNG (`1024×1024`) and SVG QR codes encoding only the permanent public card URL, Copy URL, Print layout, status-aware warnings, and production `NEXT_PUBLIC_APP_URL` validation.

- **Public Vehicle QR Page (2026-12-16):** Redesigned. Website `syncurasolution.com` (showed a Hostinger parked-domain page on 2026-12-16) and WhatsApp contact set in `src/lib/brand.ts`.
- **Digital Parking Tag (2026-12-16):** Car Sticker design rebuilt to the approved reference; one SVG drives preview, PNG, SVG and print. Pending manual check in the signed-in admin page and a physical test print/scan.

---

## 2. Supabase Setup Status

- **Project Ref:** `stczvfcsfgqkegnqmkyq` (`ap-northeast-1`)
- **Applied Migrations:**
  - `0001_initial_schema.sql`
  - `0002_table_grants.sql`
  - `0003_storage_card_media.sql`
  - `0004_optional_customer_phone.sql`
  - `0005_service_role_grants.sql`
  - `0006_qr_tags_inventory.sql` (created; ready to run in Supabase SQL Editor)
- **Tables:** `admin_users`, `customers`, `digital_cards`, `card_media`, `qr_tags` (all RLS-enabled).
- **Storage Bucket:** `card-media` (public read, admin-only write/delete, 5 MB max, JPG/PNG/WebP).

---

## 3. Pilot Customer Status

- **Business:** Mahendra Chaiwala (`mahendra-chaiwala`)
- **Category / Template:** `shop` (`Shop / Retail Business`)
- **Status:** **`draft`** (not published; awaiting owner verification of phone/WhatsApp/menu details)
- **Media:** Cover and gallery images uploaded in `card-media`; `phone`, `public_phone`, `whatsapp`, and `products` remain empty/unverified.

---

## 4. Deployment Status & Known Limitations

- **Deployment Status:** Not yet deployed to Vercel. No Git remote or Vercel CLI project is linked yet.
- **Known Limitations:**
  - `NEXT_PUBLIC_APP_URL` is currently set to `http://localhost:3000` for local development; production deployment requires setting `NEXT_PUBLIC_APP_URL` to the live Vercel/custom domain.
  - On Next.js 16 with `cacheComponents: true`, `notFound()` inside `<Suspense>` on `/[slug]` streams the Not Found UI with an initial `200` HTTP header; `/api/cards/[slug]/vcard` returns a direct `404` for unpublished/unknown slugs.
  - Local `npm run build` (Turbopack) requires loopback TCP access in restricted sandboxes; `npx next build --webpack` builds cleanly in all environments.

---

## 5. Pending & Future Work (Out of Current MVP Scope)
- Connect GitHub/Vercel and complete production deployment + Supabase Auth Site URL / Redirect URL configuration.
- Owner verification and publishing of Mahendra Chaiwala; onboarding PG and 3rd pilot customer.
- Post-MVP roadmap (not started): QR scan analytics, per-business SEO (`sitemap.xml`, `allow_indexing` toggle, JSON-LD), subscriptions/payments, customer self-service.

---

## 6. Saved Future Task — Complete Backup & Portability System (Deferred)

**Status:** Saved for future implementation (do **not** implement until explicitly requested by the user).

**Goal:** Ensure Syncura Digital Card has an independent backup and portability system so it is not permanently locked to a single Supabase project or provider.

**Saved Requirements:**
1. **Database Backup:** Documented PostgreSQL backup process exporting schemas, tables (`admin_users`, `customers`, `digital_cards`, `card_media`), records, indexes, functions (`is_active_admin()`, `set_updated_at()`), triggers, RLS policies, migration history, and safely exportable Auth data—restorable to a compatible PostgreSQL/Supabase project.
2. **Storage Backup:** Download all `card-media` objects preserving folder paths and filenames, plus an object manifest (buckets, paths, MIME types, metadata).
3. **Configuration Backup:** Document migrations, schema, RLS/grants, Storage config, Auth config, required env variable names (never secrets/passwords/tokens), and Vercel deployment config.
4. **Independent Backup Structure (gitignored, stored outside Supabase too):**
   - `backups/database/`, `backups/storage/card-media/`, `backups/configuration/`, `backups/manifests/`, `backups/README.md` (never commit customer data or private images to Git).
5. **Restore Documentation (`RESTORE_GUIDE.md`):** Step-by-step restore to a new PostgreSQL/Supabase project, re-uploading images, Auth/env/Vercel reconfiguration, verifying existing card URLs/media/QR codes, and listing Supabase-specific code areas if migrating to another provider.
6. **Safety & Testing:** Non-destructive export scripts, integrity verification, and test restore only in a separate test project when authorized.
