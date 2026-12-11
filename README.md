# Catalyst Store — Next.js Shopify Storefront

A headless e-commerce storefront built with Next.js 16 (App Router), React 19, Tailwind CSS v4, shadcn/ui, and the Shopify Storefront GraphQL API.

[![CI](https://github.com/Not-PK107/Not_shoppify_commerce/actions/workflows/ci.yml/badge.svg)](https://github.com/Not-PK107/Not_shoppify_commerce/actions/workflows/ci.yml)
[![Version](https://img.shields.io/github/v/tag/Not-PK107/Not_shoppify_commerce?label=version&sort=semver)](https://github.com/Not-PK107/Not_shoppify_commerce/releases)

## Quick Start

```bash
npm install
cp .env.example .env.local   # Add SHOPIFY_STORE_DOMAIN & SHOPIFY_STOREFRONT_ACCESS_TOKEN
npm run dev
```

- **Catalog & Product Pages:** `/`, `/products` (search, sort, pagination), and `/products/[handle]` (variant selector, zoom/swipe gallery, sanitized HTML description, streamed recommendations).
- **Cart & Checkout:** Slide-over `CartDrawer` backed by `httpOnly` cookies, Server Actions, `/api/cart`, and Shopify hosted checkout.
- **Theme & RTL:** Dark mode by default with header toggle, RTL-ready logical CSS, and `npm run shadcn:apply -- <preset>` support.

## Deployment (Zoho Catalyst Slate)

Deploy this Next.js App Router storefront (SSR, ISR, Server Actions, and API routes) to **Zoho Catalyst Slate** via the Catalyst CLI or Git integration:

1. **Activate Slate & Authenticate CLI**
   Open the [Zoho Catalyst Console](https://console.catalyst.zoho.com/), select your project → **Slate** → **Start Exploring** (one-time setup), then install and log in to the CLI:
   ```bash
   npm install -g zcatalyst-cli
   catalyst login
   ```
2. **Link the Next.js App**
   From `nextjs_shoppify/` (or connect your GitHub repo in **Slate → Create App**):
   ```bash
   catalyst slate:link --source . --name catalyst-store --framework nextjs -ni
   ```
3. **Configure Environment Variables**
   In **Slate → Settings → Environment Variables**, set:
   - `SHOPIFY_STORE_DOMAIN` (e.g. `your-store.myshopify.com`)
   - `SHOPIFY_STOREFRONT_ACCESS_TOKEN` (Storefront API token)
   - `SHOPIFY_API_VERSION` (optional, defaults to `2025-01`)
   - `SHOPIFY_STORE_NAME` (optional, defaults to `Catalyst Store`)
   - `NEXT_PUBLIC_SITE_URL` (optional, your `https://<subdomain>.onslate.com` or custom domain)
4. **Verify Locally & Deploy**
   Test locally with Catalyst, run checks, deploy to Development, then promote to Production:
   ```bash
   catalyst serve --only slate
   npm run lint && npm test && npm run build
   catalyst deploy slate catalyst-store -ni
   catalyst deploy slate catalyst-store --production -ni
   ```

> **Note:** Never commit `.env.local` or API tokens. Git-connected Slate apps auto-build on push to `main`.

## Scripts

- `npm run dev` / `npm run build` — Local development & production build
- `npm run lint` / `npm test` — ESLint & Vitest suite
- `npm run shadcn:apply -- <preset>` — Apply a shadcn/ui preset and sync App Router boundaries
