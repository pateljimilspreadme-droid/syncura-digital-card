<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

# Syncura Digital Card — AI Agent Instructions

Canonical project instructions for all AI coding sessions working on **Syncura Digital Card** (Syncura Solutions).

## 1. Project Overview
- **Product:** Syncura Digital Card — a digital visiting card platform for shops/retail, PG/accommodation, professionals, and future local business categories.
- **Business Model (Admin-Managed MVP):** Syncura admins create and manage all customer profiles and digital cards. Customers do not self-register or have dashboards. Each published card has a permanent public URL (`/<slug>`) and downloadable QR code pointing to that URL.

## 2. Technology Stack
- **Frontend:** Next.js `16.5.1` (App Router, `cacheComponents: true`), React `19.3.1`, TypeScript (`strict: true`), Tailwind CSS `4.3.3`, `lucide-react`
- **Validation & QR:** `zod`, `qrcode`
- **Backend / Database / Auth / Storage:** Supabase PostgreSQL, Supabase Auth, Supabase Storage (`@supabase/supabase-js`, `@supabase/ssr`)
- **Hosting:** Vercel

## 3. Architecture & Route Structure
- `src/proxy.ts` (Next.js 16 `proxy` convention, replacing deprecated `middleware.ts`) → `src/lib/supabase/proxy.ts`: refreshes Supabase sessions and guards `/admin/*`.
- `src/app/page.tsx`: Minimal public entry page.
- `src/app/[slug]/page.tsx`: Public digital card page (stateless `anon` client via `src/lib/supabase/public.ts`, renders **only** `status = 'published'` cards).
- `src/app/api/cards/[slug]/vcard/route.ts`: `.vcf` 3.0 download using **only** `digital_cards.profile_data` for `published` cards.
- `src/app/admin/login/page.tsx`: Admin sign-in page.
- `src/app/admin/(protected)/`:
  - `layout.tsx` & `page.tsx`: Server-guarded Admin Shell and Dashboard overview.
  - `customers/page.tsx`: Customer listing with search, category filter, status filter, and quick actions.
  - `customers/new/page.tsx` & `customers/[id]/edit/page.tsx`: Sectioned customer/card forms + `CardMediaManager`.
  - `customers/[id]/preview/page.tsx`: Admin-only preview for Draft/Published/Suspended cards.
  - `customers/[id]/qr/page.tsx`: Admin-only QR generator (PNG, SVG, Copy URL, Print, Share when published).

## 4. Database, Auth & Security Rules
- **Tables:** `admin_users`, `customers`, `digital_cards`, `card_media` (migrations `0001`–`0004` in `supabase/migrations/`).
- **Storage:** `card-media` public bucket (5 MB max; `image/jpeg`, `image/png`, `image/webp`; admin-only write/delete). Draft/suspended card media must never be rendered on public pages.
- **RLS & Authorization:**
  - `public.is_active_admin()` (`SECURITY DEFINER`, `SET search_path = public`) prevents RLS recursion.
  - Private customer records (`customers`) are strictly restricted to active admins.
  - Public (`anon`) can `SELECT` only `digital_cards` where `status = 'published'` and their `card_media`.
  - Always enforce `await requireAdmin()` (which calls `await connection()` for Next.js 16 `cacheComponents`) in protected Server Components and Server Actions—never rely on `src/proxy.ts` alone.
  - Keep `SUPABASE_SERVICE_ROLE_KEY` strictly server-side; normal admin operations use authenticated sessions + RLS.

## 5. Component Organization & Design Principles
- `src/components/admin/`: `AdminShell`, `LoginForm`, `CustomerForm`, `CardMediaManager`, `QrCodePanel`, `StatusBadge`, `CardStatusButton`.
- `src/components/cards/`: `CardRenderer`, `ShopTemplate`, `PgTemplate`, `ProfessionalTemplate`, `VisitingCardSwitcher`, `CardActions`, `CardContactDetails`, `CardGallery`, `ShareProfileButton`, `cardTheme`.
- **Design Rules:** Clean, manually designed commercial UI. Hide empty sections/buttons. Avoid excessive gradients, glassmorphism, glowing effects, decorative blobs, fake statistics, fake testimonials, or invented business details.

## 6. Testing & Deployment Requirements
- Run `npm run lint`, `npx tsc --noEmit`, and `npx next build --webpack` (or `npm run build` outside restricted sandboxes) after code changes.
- **QR Production Rule:** `src/lib/qr.ts` rejects missing or `localhost` `NEXT_PUBLIC_APP_URL` when `NODE_ENV === "production"`. Never hardcode `localhost` or temporary URLs.

## 7. Mandatory Rules for Future Development
1. Read `AGENTS.md` and `PROJECT_STATUS.md` before starting work.
2. Inspect existing code before editing; understand affected files first.
3. Avoid unnecessary changes outside the requested scope.
4. Do not change the database unless required; if a migration is needed, explain why and show the plan before applying it.
5. **Never publish customer cards without explicit user approval.**
6. **Never invent customer information or business details.**
7. Preserve existing customer data, images, QR URLs, and functionality.
8. Keep security, auth, and RLS policies intact; never expose environment secrets.
9. Test every meaningful code change; do not claim something works unless actually tested.
10. Update `PROJECT_STATUS.md` and `CHANGELOG.md` after meaningful changes (and `AGENTS.md` if architecture/rules change).
11. If unclear, ask one focused question instead of guessing; investigate root causes rather than making broad unrelated edits.

**Standard Workflow:**
1. Understand the request → 2. Inspect relevant code → 3. Briefly explain planned changes & affected files → 4. Implement → 5. Run tests → 6. Update docs → 7. Report changes, test results, and manual verification steps.
