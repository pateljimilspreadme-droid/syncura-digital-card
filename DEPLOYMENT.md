# Deployment Guide — Syncura Digital Card

## 1. Required Environment Variables

Verified from `src/lib/env.ts`, `src/lib/qr.ts`, and `.env.example`:

| Variable | Scope | Required | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Yes | Your Supabase project URL (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Yes | Your Supabase project anon/publishable key |
| `NEXT_PUBLIC_APP_URL` | Public | Yes | Live production URL (e.g. `https://syncura-digital-card.vercel.app`). Must **not** be `localhost` in production or QR generation will be blocked. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Optional | Not required by current MVP features (normal admin ops use authenticated sessions + RLS). Never prefix with `NEXT_PUBLIC_` or expose to client code. |

---

## 2. Vercel Deployment Steps

### Option A: Git-Connected Vercel Dashboard (Recommended)
1. Push this repository to a GitHub/GitLab/Bitbucket repository.
2. In **Vercel Dashboard → Add New → Project**, import the repository.
3. Keep framework preset as **Next.js** (Build command: `next build`).
4. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_APP_URL` in **Project Settings → Environment Variables** (set `NEXT_PUBLIC_APP_URL` to your assigned Vercel domain or custom domain, then redeploy if updated after the first deploy).
5. Click **Deploy**.

### Option B: Vercel CLI
1. Install and authenticate: `npm i -g vercel && vercel login`
2. Link project: `vercel link`
3. Add production env vars: `vercel env add NEXT_PUBLIC_SUPABASE_URL production` (repeat for `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `NEXT_PUBLIC_APP_URL`)
4. Deploy: `vercel --prod`

---

## 3. Supabase Production Configuration

1. **Authentication → URL Configuration:**
   - Set **Site URL** to your production URL (e.g. `https://your-domain.vercel.app`).
   - Add **Redirect URLs**:
     - `https://your-domain.vercel.app/**`
     - Keep `http://localhost:3000/**` for local development.
2. **Authentication → Providers:** Keep **Email** enabled and **public signups disabled**.
3. **Database & Storage:** Confirm migrations `0001`–`0004` are applied and `card-media` bucket + RLS policies are intact (do not reset or drop tables).

---

## 4. Production Verification Checklist

- **Homepage & Auth:** Visit `/` (200), `/admin` unauthenticated (redirects to `/admin/login`), sign in as active admin, verify `/admin` & `/admin/customers`, and test Sign out.
- **Pilot Customer:** Confirm `mahendra-chaiwala` remains `draft`, `/mahendra-chaiwala` is not publicly accessible, and `/admin/customers/<id>/preview` renders its uploaded cover and gallery images.
- **QR & vCard:** Open `/admin/customers/<id>/qr`, confirm the QR URL uses the production domain (never `localhost`), test PNG/SVG downloads, Copy URL, Print view, and scan with a mobile phone.
- **Deploying Future Changes:** Run `npm run lint`, `npx tsc --noEmit`, and `npx next build --webpack` locally before pushing to `main` (Vercel auto-deploys on push).
