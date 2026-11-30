# Next.js Shopify Storefront

A headless e-commerce storefront built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **shadcn/ui**, and the **Shopify Storefront GraphQL API**.

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Shopify Storefront API](https://img.shields.io/badge/Shopify-Storefront_API-7AB55C?style=flat-square&logo=shopify&logoColor=white)](https://shopify.dev/docs/api/storefront)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-base--nova-18181B?style=flat-square)](https://ui.shadcn.com/)

---

## Table of Contents

- [Overview & Tech Stack](#overview--tech-stack)
- [Documentation](#documentation)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running Locally](#running-locally)
- [Key Features](#key-features)
- [Project Structure](#project-structure)
- [Configuration Notes](#configuration-notes)
- [Deploying to Zoho Catalyst Slate](#deploying-to-zoho-catalyst-slate)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## Overview & Tech Stack

The storefront is organized around a clean separation of concerns:

1. **Shopify (Commerce):** Owns the product catalog, collections, variants, real-time inventory, shopping cart, and hosted checkout via the **Shopify Storefront GraphQL API**.
2. **Next.js (Application):** Owns App Router pages, layouts, dynamic SEO metadata, image optimization, and server-side commerce integration.
3. **UI & Styling:** Built with **Tailwind CSS v4** (`@tailwindcss/turbopack`), **shadcn/ui** (`base-nova` on `@base-ui/react`), `lucide-react` icons, and `next/font/google` typography (`Geist`, `Geist Mono`, `Noto Serif`, `Public Sans`).

| Layer | Technology | Version / Details |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router + Turbopack) | `16.4.6` |
| **UI Library** | React / React DOM | `19.3.0` |
| **Commerce API** | Shopify Storefront GraphQL API | `2025-01` (default) |
| **Styling** | Tailwind CSS + `tw-animate-css` | `4.3.3` / `1.4.0` |
| **Components** | shadcn/ui + `@base-ui/react` | `4.23.1` / `1.9.0` |
| **Icons** | `lucide-react` | `1.82.0` |
| **Linting** | ESLint + `eslint-config-next` | `^9` / `16.4.6` |
| **Package Manager** | npm | Lockfile: `package-lock.json` |

---

## Documentation

- [Next.js Documentation](https://nextjs.org/docs)
- [Shopify Storefront API Reference](https://shopify.dev/docs/api/storefront)
- [shadcn/ui Documentation](https://ui.shadcn.com/docs)
- [Tailwind CSS v4 Documentation](https://tailwindcss.com/docs)
- [Zoho Catalyst Slate Documentation](https://docs.catalyst.zoho.com/en/slate/introduction/)

---

## Getting Started

### Prerequisites

- **Node.js** (modern LTS / v20+; tested on `v26.13.0`)
- **npm** (lockfile uses `package-lock.json`; tested on `11.20.0`)
- A **Shopify store** with Storefront API access enabled

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/Not-PK107/Not_shoppify_commerce.git
   cd Not_shoppify_commerce
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

### Environment Variables

Create a `.env.local` file in the project root (`.env*` is gitignored in [`.gitignore`](./.gitignore)):

```env
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_STOREFRONT_ACCESS_TOKEN=your_storefront_access_token
SHOPIFY_API_VERSION=2025-01
```

#### Obtaining Shopify Credentials

1. Open your **Shopify Admin** and navigate to **Settings → Apps and sales channels → Headless** (or your custom Storefront app).
2. Create a **Storefront API access token** with product/collection read and cart permissions.
3. Publish your products and collections to that sales channel so they appear in the storefront.

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `SHOPIFY_STORE_DOMAIN` | Yes | — | Your Shopify store domain (e.g., `my-store.myshopify.com`). |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Yes | — | Access token for authenticating requests to the Shopify Storefront GraphQL API. |
| `SHOPIFY_API_VERSION` | No | `2025-01` | Shopify Storefront API release version. |

### Running Locally

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Other available commands from [`package.json`](./package.json):

```bash
# Build for production
npm run build

# Start the production server
npm run start

# Run ESLint
npm run lint
```

---

## Key Features

- **Storefront Home (`/`):** Dynamic store branding pulled from Shopify, hero section, and a grid of the latest published products.
- **Product Catalog (`/products`):** Keyword search (`?q=`), sorting (Newest, Best Selling, Price Low–High, Price High–Low, Title A–Z), and cursor-based pagination.
- **Collections (`/collections` & `/collections/[handle]`):** Paginated collection directory and collection detail pages with hero banners, breadcrumbs, sorting, and product grids.
- **Product Detail (`/products/[handle]`):** Multi-image gallery with thumbnails, interactive variant/option selection with stock awareness, quantity picker, sale price comparison, and related product recommendations.
- **Shopping Bag & Checkout:** Slide-over cart drawer with persistent cart sessions, quantity updates, item removal, and direct redirection to Shopify's hosted checkout.
- **Responsive UI & States:** Sticky header with search modal and mobile navigation drawer, plus loading skeletons, 404 handling, and an error recovery view.

---

## Project Structure

```text
.
├── components.json          # shadcn/ui preset & alias configuration
├── eslint.config.mjs        # ESLint configuration
├── jsconfig.json            # Path alias (@/* -> ./src/*)
├── next.config.mjs          # Remote image domains & Turbopack CSS config
├── package.json             # Dependencies and npm scripts
└── src/
    ├── app/                 # App Router pages, layouts, actions, and error/loading states
    ├── components/          # Cart, collection, layout, product, and shadcn/ui components
    └── lib/                 # Shopify Storefront API client, cart helpers, and utilities
```

---

## Configuration Notes

- **Remote Images ([`next.config.mjs`](./next.config.mjs)):** Configured to allow HTTPS images from `cdn.shopify.com` and `**.myshopify.com`. Add any custom image hostnames to `images.remotePatterns` if needed.
- **Theme Tokens ([`components.json`](./components.json) & [`src/app/globals.css`](./src/app/globals.css)):** Design tokens (`--storefront-*`) are layered in `@layer base` so shadcn preset updates do not overwrite storefront typography or surface variables.
- **Header Navigation:** Both `/collections` and `/collections/[handle]` routes are active in the app, while [`SiteHeader.jsx`](./src/components/layout/SiteHeader.jsx) currently links to `Home` (`/`) and `All Products` (`/products`).

---

## Deploying to Zoho Catalyst Slate

Use the [Zoho Catalyst Slate Console](https://console.catalyst.zoho.in/baas/60092590338/project/89157000000044364/Development#/slate/app) to configure and deploy the application:

1. Connect your GitHub repository in the Slate console and select **Next.js** as the framework (or deploy via the Catalyst CLI).
2. Confirm the build commands match [`package.json`](./package.json):
   - **Install command:** `npm install`
   - **Build command:** `npm run build`
   - **Start command:** `npm run start`
3. Configure `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_STOREFRONT_ACCESS_TOKEN`, and optionally `SHOPIFY_API_VERSION` in your deployment environment variables.

---

## Troubleshooting

- **Missing environment variables error:** Ensure `.env.local` exists in the project root with `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN`, then restart `npm run dev`.
- **Empty catalog or collections:** Confirm your products and collections in Shopify Admin are **Active** and published to the Storefront / Headless sales channel linked to your token.
- **Image domain errors:** Verify product/collection image hosts are covered by `images.remotePatterns` in [`next.config.mjs`](./next.config.mjs).
- **Shopify API authorization errors:** Make sure you are using a **Storefront API** access token (not an Admin API token) and a valid `SHOPIFY_API_VERSION`.

---

## License

No `LICENSE` file is currently included in this repository, and the package is marked `"private": true` in [`package.json`](./package.json).
