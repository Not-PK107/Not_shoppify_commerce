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
- [Application Workflow & Folder Structure](#application-workflow--folder-structure)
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

Create a `.env.local` file in the project root (`.env*` is gitignored in [`.gitignore`](./.gitignore)):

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

## Application Workflow & Folder Structure

### Storefront & Cart Flow

1. Server Components on `/`, `/products`, `/collections`, and `/products/[handle]` query live catalog data from the Shopify Storefront GraphQL API (`src/lib/shopify.js`) using `X-Shopify-Storefront-Access-Token` strictly on the server.
2. `RootLayout` (`src/app/layout.js`) fetches store metadata (`getShopInfo`) and loads any active cart via `getServerCart()` from the `shopify_cart_id` `httpOnly` cookie, passing `initialCart` to `CartProvider`.
3. When a shopper adds a variant on `/products/[handle]`, `CartProvider` invokes the `addItemAction` Server Action (`src/app/actions/cart.js`).
4. `addItemAction` clamps quantity to `1–99`, appends the line item to the existing Shopify cart (`addToCart`) or creates a new cart (`createCart`), and stores the cart ID in the `shopify_cart_id` cookie (`14`-day `maxAge`).
5. Quantity updates and removals run through `updateItemQuantityAction` and `removeItemAction` (`updateCartLines` / `removeFromCart`), returning the updated Shopify cart state.
6. `CartDrawer` displays line items, variant labels, and the Shopify-calculated subtotal.
7. Clicking Checkout redirects the shopper to Shopify's `https://` hosted `checkoutUrl` to complete payment.

### Project Structure

```text
├── components.json                       # shadcn/ui configuration (base-nova, mist, JSX)
├── eslint.config.mjs                     # ESLint configuration (eslint-config-next)
├── jsconfig.json                         # Path alias (@/* -> ./src/*)
├── next.config.mjs                       # Remote image domains & Turbopack CSS loader config
├── package.json                          # Scripts and dependencies (npm)
├── public/                               # Static SVG assets
└── src/
    ├── app/
    │   ├── actions/cart.js               # Server Actions for cart get, add, update, remove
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
        ├── shopify.js                    # Server-only Shopify Storefront GraphQL client
        └── utils.js                      # Utility exports
```

---

## Configuration Notes

- **Styling & Theme Tokens:** Design tokens (`--storefront-surface-hero`, `--storefront-shadow-card`) and utilities (`storefront-container`, `storefront-canvas`, `storefront-surface-hero`, `storefront-heading`) live in `src/app/globals.css` inside `@layer base` and integrate with `components.json` (`base-nova` preset).
- **Remote Images:** `next.config.mjs` allows HTTPS images from `cdn.shopify.com` and `**.myshopify.com`. Add custom hostnames to `images.remotePatterns` if your store serves media from another domain.
- **Header Navigation:** Both `/collections` and `/collections/[handle]` routes are active in the app, while `SiteHeader.jsx` currently links to `Home` (`/`) and `All Products` (`/products`).

---

## Deployment

This application can be deployed using Zoho Catalyst. Depending on the application architecture, you can choose one of the following deployment approaches.

### 1. Deploy using Zoho Catalyst Slate

For the current Next.js application, Zoho Catalyst Slate can be used to deploy the complete project directly from a GitHub repository.

**Steps:**

1. Push the project source code to a GitHub repository.
2. Log in to the [Zoho Catalyst Console](https://console.catalyst.zoho.in/).
3. Open your Catalyst project and navigate to Slate.
4. Choose the option to deploy from a GitHub repository.
5. Connect your repository and configure the application settings.
6. Select the appropriate Next.js runtime and configure the build and start commands:
   - Build: `npm run build`
   - Start: `npm run start`
7. Add the required environment variables (`SHOPIFY_STORE_DOMAIN`, `SHOPIFY_STOREFRONT_ACCESS_TOKEN`, and optionally `SHOPIFY_API_VERSION`) through the deployment settings.
8. Start the deployment and monitor the build logs.
9. Once deployment is successful, access the application through the generated deployment URL.

### 2. Deploy using Zoho Catalyst AppSail (Separate Backend Architecture)

If you choose to separate the frontend and backend into independent applications, Zoho Catalyst AppSail can be used to deploy the backend as a standalone service.

**Steps:**

1. Separate the backend APIs and business logic from the frontend application.
2. Prepare the backend as an independently runnable application.
3. Configure the required runtime, dependencies, and startup command.
4. Install and configure the Zoho Catalyst CLI.
5. Initialize or associate the backend with your Catalyst project.
6. Configure the AppSail service and required environment variables.
7. Deploy the backend using the supported AppSail deployment workflow.
8. Obtain the deployed backend API URL.
9. Configure the frontend to communicate with the deployed backend.
10. Update CORS settings and production environment variables as required.

**Important:** Keep API tokens, store credentials, and other sensitive configuration values in environment variables. Never commit secret credentials to your GitHub repository.

For additional information, refer to the [Zoho Catalyst Documentation](https://docs.catalyst.zoho.com/).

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
