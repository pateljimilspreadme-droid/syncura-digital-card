# Changelog — Syncura Digital Card

All notable project changes are recorded chronologically below.

## [2026-12-17] — Bulk Pre-Printed QR Tags & First-Scan Activation
- Added `supabase/migrations/0006_qr_tags_inventory.sql` with the `qr_tags` table (RLS + role grants) and atomic `SECURITY DEFINER` function `activate_qr_tag()` for one-time first-scan activation.
- Added `/t/[tagCode]` public route and `TagActivationForm.tsx` so scanning an `unassigned` tag shows a one-time activation form, and subsequent scans display the locked `ParkingTemplate` card (no public editing).
- Added `/admin/tags` (`BulkTagGeneratorForm.tsx`, `QrTagActions.tsx`, `QrTagBatchPrintButton.tsx`) and `QR Tags` navigation item in `AdminShell.tsx` to generate sequential tag batches, download `Tag ID` stickers (`carStickerSvg.ts`), print A4 sticker sheets, reset/disable tags, and edit linked vehicle cards.
- Updated custom production domain to `https://qr.syncurasolution.com`.

## [2026-12-16] — Public Vehicle QR Page Redesign
- Redesigned `ParkingTemplate.tsx` (mobile-first header with number plate, consistent contact buttons, owner note, Syncura parking tag offer and compact footer). Call, WhatsApp, Emergency and Share behaviour unchanged.
- Added `src/lib/brand.ts` for the official Syncura website and contact link; set to `https://syncurasolution.com` and the Syncura WhatsApp number (an empty value hides the button or link).
- Parking pages no longer show the generic "Powered by Syncura Digital Card" footer (`CardRenderer.tsx`).

## [2026-12-16] — Digital Parking Tag Redesign
- Rebuilt the Car Sticker design to match the approved reference in a single SVG builder (`src/components/admin/carStickerSvg.ts`), now shared by the live preview, PNG export (`1958×2556`), SVG export and print (90 mm wide), replacing three separate drawings in `QrCodePanel.tsx`.
- Car Sticker mode now shows "Print Tag" and an accurate download description. QR generation and encoded URLs are unchanged.

## [2026-12-15] — Full-Width Branded Hero & Side-by-Side Front/Back Card UI
- Upgraded `VisitingCardSwitcher.tsx`, `cardTheme.ts`, `CardRenderer.tsx`, `ShopTemplate.tsx`, `PgTemplate.tsx`, `ProfessionalTemplate.tsx`, and `src/app/[slug]/page.tsx` to a full-width branded hero banner with side-by-side Front & Back visiting card presentation (`max-w-5xl` layout) and category-specific brand colors (`shop` crimson/amber, `pg` teal, `professional` navy).
- Added subtle CSS-only `cardFadeUp` entrance animations (`src/app/globals.css`) with `prefers-reduced-motion` support and smooth hover elevation on visiting cards.
- Refined Hero primary CTAs, dark slate Back visiting card contrast, 2-column Shop products/PG room-types grids, icon-badged Quick Action tiles, and sleek Admin Preview frame.
- Added category-wise product & price grouping in `ShopTemplate.tsx` for grocery/kirana and multi-category shops.
- Added per-card `theme_color` selector (`navy`, `teal`, `emerald`, `amber`, `crimson`) so each business uses its own brand color instead of one fixed color.
- Added PG **Weekly Food Menu** (Monday–Sunday Breakfast/Lunch/Dinner) in `PgTemplate.tsx`, `CustomerForm.tsx`, and Zod validation.
- Added official Syncura Solutions `S` symbol (`public/syncura-logo.png`) and upgraded the **Car Sticker** QR card + PNG/SVG exports (`QrCodePanel.tsx`, `ParkingTemplate.tsx`) with `SYNCURA | SOLUTIONS` lockup, viewfinder corner brackets, `Vehicle Owner ID` shield pill, and Graphite Dark bottom tag.
- Applied official **Syncura Solutions** brand palette (Graphite `#0B0D0E` / `#0E1113` + Signal Teal `#0B7A72` / `#3DD6C8`) to `ParkingTemplate.tsx` and the Car Sticker QR PNG/SVG exports in `QrCodePanel.tsx`.
- Added **Vehicle / Car Parking QR** (`parking`) category, `ParkingTemplate.tsx` (privacy-safe Call, pre-filled WhatsApp parking alert, Emergency Contact), and `Car Sticker` QR mode with consistent **Syncura Solutions · Smart Vehicle QR** branding in `QrCodePanel.tsx`.
- Upgraded QR Code page (`QrCodePanel.tsx`, `customers/[id]/qr/page.tsx`) to an interactive 2-column QR Studio with Branded Standee vs QR Only mode, live callout text customization, and print-ready branded PNG (`1080×1380`) & SVG downloads containing business name, branding, instruction, and URL.
- Added `supabase/migrations/0005_service_role_grants.sql` for `service_role` table privileges.

## [2026-12-14] — MVP Documentation & Deployment Preparation
- Finalized permanent project documentation: `AGENTS.md`, `PROJECT_STATUS.md`, `DEPLOYMENT.md`, and `CHANGELOG.md`.
- Updated `.gitignore` to allow tracking `.env.example` while keeping `.env.local` ignored.

## [2026-12-14] — Public Card UI Redesign (Templates & Visiting Card Switcher)
- Added category-aware brand themes (`src/components/cards/cardTheme.ts`) and interactive **Front / Back** visiting card switcher (`VisitingCardSwitcher.tsx`).
- Updated `ShopTemplate`, `PgTemplate`, `ProfessionalTemplate`, `CardActions`, `CardContactDetails`, `CardGallery`, and `CardRenderer`.

## [2026-12-14] — Phase 4: QR Code Generation & Management
- Installed `qrcode` and `@types/qrcode`.
- Added `src/lib/qr.ts` with production `NEXT_PUBLIC_APP_URL` validation (rejects missing/`localhost` URLs in production).
- Added `/admin/customers/[id]/qr`, `QrCodePanel.tsx` (PNG/SVG downloads, Copy URL, Share, Print layout, Draft/Suspended warnings), and slug-change warning in `CustomerForm.tsx`.

## [2026-12-14] — Pilot Customer Setup (Mahendra Chaiwala)
- Applied migration `0004_optional_customer_phone.sql` making `customers.phone` nullable without affecting existing records.
- Updated TypeScript types, Zod validation, server actions, and admin UI for optional customer phone.
- Created `mahendra-chaiwala` in `draft` status and prepared enhanced WebP storefront/logo visuals.

## [2026-12-14] — Phase 3: Public Digital Card & Storage
- Applied migration `0003_storage_card_media.sql` creating the `card-media` bucket and admin-only write RLS policies.
- Implemented `/[slug]`, `/api/cards/[slug]/vcard`, `/admin/customers/[id]/preview`, `CardMediaManager`, and safe logo/cover replacement actions.

## [2026-12-14] — Phase 2: Customer & Digital Card Management
- Implemented `/admin/customers` (search, category filter, status filter, quick status toggle), `/admin/customers/new`, and `/admin/customers/[id]/edit`.
- Added `CardProfileData` types, Zod validation, and authenticated RLS server actions.

## [2026-12-14] — Phase 1: Project Foundation & Auth
- Initialized Next.js 16, TypeScript, Tailwind CSS, and Supabase SSR (`src/proxy.ts` + `requireAdmin()`).
- Applied `0001_initial_schema.sql` and `0002_table_grants.sql` (`admin_users`, `customers`, `digital_cards`, `card_media`, `is_active_admin()`).
- Built `/admin/login` and `/admin` Dashboard shell.
