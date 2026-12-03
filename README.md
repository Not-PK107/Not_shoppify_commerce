# Next.js Shopify Storefront

**A modern Next.js headless e-commerce storefront powered by the Shopify Storefront GraphQL API and shadcn/ui.**

Next.js Shopify Storefront is a full-stack e-commerce application built with the Next.js App Router, React 19, Tailwind CSS v4, Base UI / shadcn/ui, and the Shopify Storefront GraphQL API. It pairs a minimal, responsive storefront UI with server-side Shopify catalog queries, `httpOnly` cookie-backed cart sessions, and Shopify's hosted checkout.

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?style=flat&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-149ECA?style=flat&logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Shopify Storefront API](https://img.shields.io/badge/Shopify-Storefront_API-7AB55C?style=flat&logo=shopify&logoColor=white)](https://shopify.dev/docs/api/storefront)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-base--nova-18181B?style=flat)](https://ui.shadcn.com/)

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

| Variable | Required | Scope | Description |
| --- | --- | --- | --- |
| `SHOPIFY_STORE_DOMAIN` | Yes | Server-only | Your Shopify store domain (e.g., `my-store.myshopify.com`). Protocol and trailing slashes are normalized automatically. |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Yes | Server-only | Storefront API access token sent via `X-Shopify-Storefront-Access-Token` to authenticate GraphQL requests. Never exposed to the browser. |
| `SHOPIFY_API_VERSION` | No | Server-only | Shopify Storefront API release version (defaults to `2025-01`). |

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

## Key Features

### Storefront & Discovery
- **Homepage (`/`):** Dynamic store branding (`getShopInfo`), store hero banner, and a 4-column `Latest Products` showcase.
- **Product Catalogue (`/products`):** Keyword search (`?q=`), sorting (`Newest`, `Best Selling`, `Price: Low to High`, `Price: High to Low`, `Title: A–Z`), and cursor-based pagination (`12` products per page).
- **Collections (`/collections` & `/collections/[handle]`):** Paginated collection directory and collection detail pages with hero banners, breadcrumbs, sorting (`Featured`, `Best Selling`, `Newest`, `Price: Low to High`, `Price: High to Low`, `Title: A–Z`), and product grids.
- **Product Detail Pages (`/products/[handle]`):** Multi-image gallery (`ProductGallery`), variant/option selector (`ToggleGroup`) with stock awareness, quantity stepper, sale price comparison, and `You May Also Like` recommendations.

### Shopping Bag & Checkout
- **Slide-Over Bag (`CartDrawer`):** Accessible from the sticky header (`SiteHeader`), with live item counts, quantity steppers (`1–99`), item removal, and subtotal calculation (`formatMoney`).
- **Server-Synced Cart & Hosted Checkout:** Cart mutations execute through Next.js Server Actions (`src/app/actions/cart.js`) backed by an `httpOnly` cookie (`shopify_cart_id`), and redirect directly to Shopify's verified `https://` hosted `checkoutUrl`.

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

This is a full-stack Next.js App Router application (Server Components + Server Actions) and can be deployed to any Node.js / Next.js hosting platform (such as Vercel or Zoho Catalyst):

1. Push your repository to GitHub (ensure `.env.local` is not committed).
2. Configure the build and start commands on your hosting provider:
   - Build: `npm run build`
   - Start: `npm run start`
3. Set the required environment variables in your deployment settings:
   - `SHOPIFY_STORE_DOMAIN`
   - `SHOPIFY_STOREFRONT_ACCESS_TOKEN`
   - `SHOPIFY_API_VERSION` (optional, defaults to `2025-01`)

**Important:** Keep API tokens, store credentials, and other sensitive configuration values in environment variables. Never commit secret credentials to your GitHub repository.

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
