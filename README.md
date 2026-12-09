# Next.js Shopify Storefront

**A modern Next.js headless e-commerce storefront powered by the Shopify Storefront GraphQL API and shadcn/ui.**

Next.js Shopify Storefront is a full-stack e-commerce application built with the Next.js App Router, React 19, Tailwind CSS v4, Base UI / shadcn/ui, and the Shopify Storefront GraphQL API. It pairs a minimal, responsive storefront UI with server-side Shopify catalog queries, `httpOnly` cookie-backed cart sessions, and Shopify's hosted checkout.

[![CI](https://github.com/Not-PK107/Not_shoppify_commerce/actions/workflows/ci.yml/badge.svg)](https://github.com/Not-PK107/Not_shoppify_commerce/actions/workflows/ci.yml)
[![Version](https://img.shields.io/github/v/tag/Not-PK107/Not_shoppify_commerce?label=version&sort=semver)](https://github.com/Not-PK107/Not_shoppify_commerce/releases)

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Documentation Links](#documentation-links)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [1. Install Dependencies](#1-install-dependencies)
  - [2. Configure Shopify Credentials](#2-configure-shopify-credentials)
  - [3. Run the Development Server](#3-run-the-development-server)
- [Key Features](#key-features)
- [Project Structure](#project-structure)
- [Configuration Notes](#configuration-notes)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## Architecture Overview

- **Next.js App Router (`src/app/`):** Renders the storefront pages (`/` home, `/products`, `/products/[handle]`, `/collections`, `/collections/[handle]`) along with loading skeletons, error recovery, and `not-found` views, and runs Next.js Server Actions (`src/app/actions/cart.js`) for cart mutations.
- **Shopify Storefront GraphQL Client (`src/lib/shopify.js`):** Server-only client (`server-only`) querying store metadata, products, collections, recommendations, and Shopify Cart API mutations with `revalidate: 60` caching for catalog reads and `cache: "no-store"` for carts.
- **Cart Session & State (`src/lib/cart.js`, `src/components/cart/CartProvider.jsx`):** Persists the Shopify cart ID in an `httpOnly` cookie (`shopify_cart_id`, 14-day `maxAge`), hydrates initial cart state on the server (`getServerCart`), and manages the slide-over shopping bag (`CartDrawer`) in React context.
- **UI & Styling (`src/components/ui/`, `src/app/globals.css`):** Built with Tailwind CSS v4 (`@tailwindcss/turbopack`), shadcn/ui (`base-nova` preset on `@base-ui/react`), `lucide-react` icons, and `next/font/google` typography (`Geist`, `Geist Mono`, `Noto Serif`, `Public Sans`).

---

## Documentation Links

- [Next.js App Router Documentation](https://nextjs.org/docs/app)
- [Shopify Storefront API Reference](https://shopify.dev/docs/api/storefront)
- [Shopify Cart API Guide](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage)
- [shadcn/ui Documentation](https://ui.shadcn.com/docs)

---

## Getting Started

### Prerequisites

- **Node.js** `20+` (verified on `v26.13.0`)
- **npm** (this repository uses `package-lock.json`; verified on `11.20.0`)
- A **Shopify** store with a Storefront API access token from **Settings → Apps and sales channels → Headless** (or a custom Storefront app)

### 1. Install Dependencies

```bash
git clone https://github.com/Not-PK107/Not_shoppify_commerce.git
cd Not_shoppify_commerce
npm install
```

### 2. Configure Shopify Credentials

Create a `.env.local` file in the project root by copying [`.env.example`](./.env.example) (`.env*` except `.env.example` is gitignored in [`.gitignore`](./.gitignore)):

```bash
cp .env.example .env.local
```

Then fill in your store credentials:

```env
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_STOREFRONT_ACCESS_TOKEN=your_storefront_access_token
SHOPIFY_API_VERSION=2025-01
```

### 3. Run the Development Server

Start the local development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

For production verification:

```bash
npm run lint
npm run build
npm run start
```





---

## Project Structure

```text
├── .env.example                          # Example environment variables template
├── .gitignore                            # Git ignore rules
├── components.json                       # shadcn/ui configuration (base-nova, mist, JSX)
├── eslint.config.mjs                     # ESLint configuration (eslint-config-next)
├── jsconfig.json                         # Path alias (@/* -> ./src/*)
├── next.config.mjs                       # Remote image domains & Turbopack CSS loader config
├── package.json                          # Scripts and dependencies (npm)
└── src/
    ├── app/
    │   ├── actions/cart.js               # Server Actions for cart add, update, remove
    │   ├── collections/                  # Collections directory and [handle] detail pages
    │   ├── products/                     # Catalogue index and [handle] detail pages
    │   ├── error.js                      # Route error boundary and recovery view
    │   ├── globals.css                   # Tailwind v4 theme & storefront tokens
    │   ├── layout.js                     # Root layout, Google Fonts, CartProvider
    │   ├── loading.js                    # Root loading skeleton
    │   ├── not-found.js                  # Custom 404 page
    │   └── page.js                       # Storefront homepage
    ├── components/
    │   ├── cart/                         # CartProvider (store state) & CartDrawer
    │   ├── collection/                   # CollectionCard
    │   ├── layout/                       # SiteHeader & SiteFooter
    │   ├── product/                      # ProductCard, Gallery, Details, SortSelect
    │   └── ui/                           # shadcn/ui primitives (@base-ui/react)
    └── lib/
        ├── cart.js                       # Server-only httpOnly cookie cart helper
        ├── format.js                     # Currency formatter & HTML stripper
        └── shopify.js                    # Server-only Shopify Storefront GraphQL client
```

---

## Configuration Notes

- **Styling & Theme Tokens:** Design tokens (`--storefront-surface-hero`, `--storefront-shadow-card`) and utilities (`storefront-container`, `storefront-canvas`, `storefront-surface-hero`, `storefront-heading`) live in `src/app/globals.css` inside `@layer base` and integrate with `components.json` (`base-nova` preset).
- **Remote Images:** `next.config.mjs` allows HTTPS images from `cdn.shopify.com` and `**.myshopify.com`. Add custom hostnames to `images.remotePatterns` if your store serves media from another domain.
- **Header Navigation:** `SiteHeader.jsx` links to `Home` (`/`), `All Products` (`/products`), and `Collections` (`/collections`).

---

## Deployment 

This Next.js App Router storefront (SSR, ISR, Server Actions, and API routes) can be deployed to **Zoho Catalyst Slate** via Git-based deployments or the Catalyst CLI:

### 1. Activate Slate & Install Catalyst CLI
1. Open the [Zoho Catalyst Console](https://console.catalyst.zoho.com/), select your project, go to **Slate** in the left sidebar, and click **Start Exploring** (one-time activation).
2. Install and authenticate the Catalyst CLI if you haven't already:
   ```bash
   npm install -g zcatalyst-cli
   catalyst login
   ```

### 2. Link the Next.js Project to Slate
From the `nextjs_shoppify/` project root, link the app with the `nextjs` framework (or connect your GitHub repository directly from **Slate → Create App** in the Catalyst Console):
```bash
catalyst slate:link --source . --name catalyst-store --framework nextjs -ni
```

### 3. Configure Environment Variables
In the Catalyst Console under **Slate → Settings → Environment Variables**, add:
- `SHOPIFY_STORE_DOMAIN` (e.g., `your-store.myshopify.com`)
- `SHOPIFY_STOREFRONT_ACCESS_TOKEN`
- `SHOPIFY_API_VERSION` 


### 4. Test Locally Before Deploying
Verify the storefront locally with Catalyst and run the verification suite:
```bash
catalyst serve --only slate
npm run lint && npm test && npm run build
```

### 5. Deploy to Development & Production
1. Deploy to **Development** first and verify on the generated `*.onslate.com` preview URL:
   ```bash
   catalyst deploy slate catalyst-store -ni
   ```
2. Once verified, promote to **Production**:
   ```bash
   catalyst deploy slate catalyst-store --production -ni
   ```

> **Note:** If you connected your GitHub repository in the Catalyst Console, pushing to `main` (or opening PRs for preview deploys) will automatically trigger Slate builds and deployments. Never commit `.env.local` or secret tokens to Git.

---

## Troubleshooting

- **`Missing required Shopify server configuration in environment variables.`:**
  Ensure `.env.local` exists in the project root with `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN`, with no extra quotes or spaces, then restart `npm run dev`.
- **Empty product catalogue or collections:**
  Confirm your products and collections in Shopify Admin are **Active** and published to the Storefront / Headless sales channel linked to your access token.
- **Shopify API or image domain errors:**
  Verify you are using a **Storefront API** access token (not an Admin API token), a valid `SHOPIFY_API_VERSION`, and that product image hosts are covered by `images.remotePatterns` in `next.config.mjs`.
- **`next build` fails to download Google Fonts (`Geist`, `Geist Mono`, `Noto Serif`, `Public Sans`):**
  `src/app/layout.js` loads fonts via `next/font/google`. Make sure the build environment has outbound HTTPS access to `fonts.googleapis.com`.
