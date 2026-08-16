# LnkBox

Interactive CV and profile pages. Build a boxed, single-page CV with a visual editor, publish it at a clean public URL, and export an ATS-friendly PDF — all in one place.

Free to publish. Pro ($4/month or $7 lifetime) unlocks the ATS PDF export and the full analytics dashboard.

---

## Features

### Free

- **Auth** — magic-link email login (Resend SMTP) plus GitHub and Google OAuth with persistent sessions.
- **CV editor** (`/account/editor`) — flat/boxed design, no shadows. Sections: Profile (photo with built-in cropper), About (Markdown), Experience, Education, Skills, Projects (fetch GitHub repos), Languages, and custom sections.
- **Automatic ordering** — items sort by date; sections and items can be reordered.
- **Public profile** (`/p/[username]`) — responsive 1- or 2-column layout with a "Change layout" toggle, dark/light mode, and custom accent color.
- **Built-in legal pages** — `/terms` and `/privacy`.

### Pro

- **ATS PDF export** — a minimalist, one-column, print-optimized PDF generated with `@react-pdf/renderer`. The export tool includes a live preview, 10 templates, color palettes (+ custom accent), text-size slider, photo toggle, and an optional "show links" box.
- **Analytics dashboard** (`/account/analytics`) — company-specific share links, monthly views, average engaged duration, source breakdown, and visit details (date, approximate city/country, device, duration), styled with the profile accent color.

---

## Tech stack

- **Framework:** Next.js 15 (App Router), React 18, TypeScript, Tailwind CSS
- **Database & auth:** Supabase (PostgreSQL, Auth, Storage) with Row Level Security
- **Payments:** Paddle Billing (transactions + subscriptions, sandbox support)
- **Emails:** Resend (SMTP for magic links)
- **PDF:** `@react-pdf/renderer`
- **Markdown:** `react-markdown` + `remark-gfm`

---

## Project structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── pricing/              # Public pricing page
│   ├── login/                # Sign in (magic link, GitHub, Google)
│   ├── callback/             # OAuth callback
│   ├── terms/ privacy/       # Legal pages
│   ├── p/[username]/         # Public CV page
│   ├── account/
│   │   ├── page.tsx          # Account home
│   │   ├── editor/           # CV editor
│   │   ├── analytics/        # Analytics dashboard (Pro)
│   │   └── actions.ts        # Account server actions
│   ├── pro/actions.ts        # Pro checkout logic
│   ├── api/
│   │   ├── views/track/      # Anonymized view session creation
│   │   ├── views/heartbeat/  # Signed visible-time heartbeats
│   │   └── webhooks/paddle/  # Paddle webhook (activates Pro)
│   └── robots.ts sitemap.ts
├── components/
│   ├── cv/                   # Public page, editor rendering, PDF + preview
│   ├── editor/               # Editor sections and UI primitives
│   ├── pro/                  # Checkout overlay, upgrade banner, pricing CTA
│   ├── layout/               # Header, nav, theme toggle
│   └── auth/ account/ ui/
├── lib/
│   ├── supabase/             # client / server / admin / middleware clients
│   ├── pdf-colors.ts         # Color tokens for PDF templates
│   ├── geo.ts                # IP → approximate city/country (ipwho.is)
│   ├── pro.ts                # Pro status logic
│   └── color.ts date.ts
├── types/database.ts         # Shared types, defaults, validators
└── middleware.ts             # Session refresh + CSP (with nonce)
supabase/
├── schema.sql                # Full schema: tables, RLS, triggers, storage
└── migrations/               # Incremental migrations
```

---

## Getting started

Prerequisites: Node.js 20+, a Supabase project, a Resend account, and (for Pro) a Paddle account.

```bash
# 1. Install dependencies
npm install

# 2. Copy the environment template and fill it in
cp .env.example .env

# 3. Apply the database schema (see below), then run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Supabase setup

1. Create a project in the Supabase dashboard.
2. Paste `supabase/schema.sql` into the SQL Editor and run it. It creates:
   - the `profiles` table (1:1 with `auth.users`) with RLS (public read, owner write);
   - triggers that create a profile on signup and keep `updated_at` fresh;
   - the public `cv-assets` storage bucket (owner-only writes);
   - the `views` table with RLS (public insert, owner select), company attribution and visible-time duration, plus the `count_recent_views` anti-spam function;
   - the `is_pro` / `pro_expires_at` columns and the `delete_my_account()` function.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from **Project Settings → API**.
4. Set `SUPABASE_SERVICE_ROLE_KEY` (server-only, used by Paddle and view tracking).
5. Enable the auth providers you want (Email magic link, GitHub, Google) in **Authentication → Providers** and add the callback URL.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project credentials (browser-safe). |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL, used by sitemap/robots. |
| `SUPABASE_SERVICE_ROLE_KEY` | Service-role key, server-only (Paddle webhook and view tracking). |
| `VIEW_IP_HASH_SECRET` | HMAC secret for hashing visitor IPs and signing heartbeat tokens (`openssl rand -hex 32`). Never store raw IPs. |
| `PADDLE_ENV` | `sandbox` while testing, empty for production. |
| `PADDLE_API_KEY` | Paddle server-side API key. |
| `PADDLE_LIFETIME_PRICE_ID` / `PADDLE_MONTHLY_PRICE_ID` | Catalog price IDs ($7 lifetime, $4/month). |
| `PADDLE_WEBHOOK_SECRET` | Webhook signing secret (Developer Tools → Webhooks). |
| `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` | Browser-side Paddle token for the checkout overlay. |
| `NEXT_PUBLIC_PADDLE_ENV` | Mirrors `PADDLE_ENV` for the browser. |

### Paddle setup (Pro)

1. Create the two prices in your catalog: a one-time **$7** price and a **$4/month** recurring price.
2. Copy their IDs to `PADDLE_LIFETIME_PRICE_ID` and `PADDLE_MONTHLY_PRICE_ID`.
3. Generate a client-side token (**Developer Tools → Authentication**) and a webhook signing secret (**Developer Tools → Webhooks**).
4. Add a webhook pointing to `https://<your-domain>/api/webhooks/paddle` with the events `transaction.completed`, `subscription.activated`, `subscription.updated`, and `subscription.cancelled`.
5. The webhook verifies the Paddle signature (HMAC-SHA256, timing-safe compare) and updates the profile's `is_pro` / `pro_expires_at`. One-time payments grant a lifetime license; subscriptions keep Pro active until the paid period ends.

### Payments & privacy details

- The checkout is created server-side (`createProCheckout`); `profile_id` travels in `custom_data` so the webhook knows which account to activate.
- Visitor IPs are **never stored**: only an HMAC-SHA256 hash (`ip_hash`), used solely for rate limiting. City/country come from a best-effort lookup against `ipwho.is` (skipped for private/local IPs) and the owner's own visits are ignored.
- The tracking endpoint is rate-limited (10 views per hashed IP per 60s) via the `security definer` function `count_recent_views`, so anonymous visitors can't be abused to flood the table.
- Public pages accept an optional `?ref=<company>` attribution. Visible time is reported every 10 seconds through an HMAC-signed heartbeat; the server caps increases against elapsed time and performs updates with the service role, without exposing a public `UPDATE` policy.

### Security notes

- **CSP with nonce** injected in the middleware, plus static headers in `next.config.mjs`: HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, strict `Referrer-Policy`, and a restrictive `Permissions-Policy`.
- Row Level Security on every table; the browser only ever uses the anon key.
- The public page shows a subtle tiled watermark with the profile username (hidden from the owner) so screenshots can be traced back to the profile.

---

## Scripts

```bash
npm run dev       # Development server
npm run build     # Production build
npm run start     # Start the production build
npm run lint      # ESLint
```

---

## Deployment

Deploy to Vercel: import the repository, add the environment variables above, and set `NEXT_PUBLIC_SITE_URL` to your production URL. Then point the Supabase auth redirect URLs and the Paddle webhook at the deployed domain.

---

## License

Private repository — all rights reserved.
