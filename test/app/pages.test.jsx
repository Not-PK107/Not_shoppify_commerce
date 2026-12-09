import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

const { mockNotFound, mockShopify } = vi.hoisted(() => ({
  mockNotFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
  mockShopify: {
    getShopInfo: vi.fn(),
    getProducts: vi.fn(),
    getProductByHandle: vi.fn(),
    getProductRecommendations: vi.fn(),
    getCollections: vi.fn(),
    getCollectionByHandle: vi.fn(),
    getCollectionProducts: vi.fn(),
    getSitemapHandles: vi.fn(),
  },
}));

vi.mock("next/navigation", () => ({
  notFound: () => mockNotFound(),
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/lib/shopify", () => mockShopify);

vi.mock("@/components/cart/CartProvider", () => ({
  useCart: () => ({ addItem: vi.fn(), isPending: false }),
}));

import HomePage from "@/app/page";
import ProductsPage from "@/app/products/page";
import ProductDetailPage, {
  generateMetadata as generateProductMetadata,
} from "@/app/products/[handle]/page";
import { RelatedProducts } from "@/components/product/RelatedProducts";
import CollectionsPage from "@/app/collections/page";
import CollectionDetailPage, {
  generateMetadata as generateCollectionMetadata,
} from "@/app/collections/[handle]/page";
import NotFound from "@/app/not-found";
import GlobalError from "@/app/error";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

const sampleProduct = {
  id: "p1",
  handle: "tee",
  title: "Sample Tee",
  description: "Soft cotton tee",
  availableForSale: true,
  priceRange: {
    minVariantPrice: { amount: "20.00", currencyCode: "USD" },
    maxVariantPrice: { amount: "20.00", currencyCode: "USD" },
  },
  images: [],
  variants: [
    {
      id: "v1",
      title: "Default Title",
      availableForSale: true,
      selectedOptions: [{ name: "Title", value: "Default Title" }],
      price: { amount: "20.00", currencyCode: "USD" },
    },
  ],
  options: [],
};

describe("App Router pages", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("HomePage renders shop hero and products or empty fallback", async () => {
    mockShopify.getShopInfo.mockResolvedValue({
      name: "Demo Store",
      description: "Best goods",
    });
    mockShopify.getProducts.mockResolvedValue({
      products: [sampleProduct],
      pageInfo: { hasNextPage: true, endCursor: "c1" },
    });

    const ui = await HomePage();
    render(ui);
    expect(screen.getByText("Demo Store")).toBeInTheDocument();
    expect(screen.getByText("Sample Tee")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /View More Products/i })
    ).toHaveAttribute("href", "/products?after=c1");
  });

  it("ProductsPage renders search results and empty state", async () => {
    mockShopify.getProducts.mockResolvedValue({
      products: [],
      pageInfo: { hasNextPage: false, hasPreviousPage: false },
    });

    const ui = await ProductsPage({
      searchParams: Promise.resolve({ q: "hat", sort: "PRICE_ASC" }),
    });
    render(ui);
    expect(screen.getByText('Search: "hat"')).toBeInTheDocument();
    expect(screen.getByText("No matching products found")).toBeInTheDocument();
  });

  it("ProductDetailPage renders product and calls notFound when missing", async () => {
    mockShopify.getProductByHandle.mockResolvedValue(null);
    expect(
      await generateProductMetadata({ params: Promise.resolve({ handle: "x" }) })
    ).toEqual({ title: "Product Not Found" });

    await expect(
      ProductDetailPage({ params: Promise.resolve({ handle: "x" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND");

    mockShopify.getProductByHandle.mockResolvedValue(sampleProduct);
    mockShopify.getProductRecommendations.mockResolvedValue([
      sampleProduct,
      { ...sampleProduct, id: "p2", handle: "cap", title: "Related Cap" },
    ]);

    const ui = await ProductDetailPage({
      params: Promise.resolve({ handle: "tee" }),
    });
    render(ui);
    expect(
      screen.getByRole("heading", { name: "Sample Tee" })
    ).toBeInTheDocument();

    const relatedUi = await RelatedProducts({ productId: "p1" });
    render(relatedUi);
    expect(screen.getByText("Related Cap")).toBeInTheDocument();
  });

  it("CollectionsPage and CollectionDetailPage handle data and notFound", async () => {
    mockShopify.getCollections.mockResolvedValue({
      collections: [{ id: "c1", handle: "summer", title: "Summer" }],
      pageInfo: { hasNextPage: false, hasPreviousPage: false },
    });
    render(
      await CollectionsPage({ searchParams: Promise.resolve({}) })
    );
    expect(screen.getByText("Summer")).toBeInTheDocument();

    mockShopify.getCollectionProducts.mockResolvedValue(null);
    expect(
      await generateCollectionMetadata({
        params: Promise.resolve({ handle: "missing" }),
      })
    ).toEqual({ title: "Collection Not Found" });

    await expect(
      CollectionDetailPage({
        params: Promise.resolve({ handle: "missing" }),
        searchParams: Promise.resolve({}),
      })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("NotFound and GlobalError render expected actions", () => {
    render(<NotFound />);
    expect(screen.getByText("Page not found")).toBeInTheDocument();

    const reset = vi.fn();
    render(<GlobalError reset={reset} />);
    fireEvent.click(screen.getByRole("button", { name: "Try Again" }));
    expect(reset).toHaveBeenCalled();
  });

  it("robots and sitemap generate expected SEO entries and handle errors", async () => {
    const robotsConfig = robots();
    expect(robotsConfig.rules[0].disallow).toContain("/api/");
    expect(robotsConfig.sitemap).toMatch(/\/sitemap\.xml$/);

    mockShopify.getSitemapHandles.mockResolvedValue({
      productHandles: ["tee"],
      collectionHandles: ["summer"],
    });

    const entries = await sitemap();
    expect(entries.map((e) => e.url)).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/\/products$/),
        expect.stringMatching(/\/collections$/),
        expect.stringMatching(/\/products\/tee$/),
        expect.stringMatching(/\/collections\/summer$/),
      ])
    );

    mockShopify.getSitemapHandles.mockRejectedValue(new Error("Offline"));
    const fallbackEntries = await sitemap();
    expect(fallbackEntries).toHaveLength(3);
  });
});
