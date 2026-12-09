import { getSitemapHandles } from "@/lib/shopify";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "http://localhost:3000";

export default async function sitemap() {
  const staticRoutes = ["", "/products", "/collections"].map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: "daily",
    priority: route === "" ? 1.0 : 0.8,
  }));

  try {
    const { productHandles, collectionHandles } = await getSitemapHandles({
      first: 100,
    });

    const productRoutes = productHandles.map((handle) => ({
      url: `${siteUrl}/products/${encodeURIComponent(handle)}`,
      changeFrequency: "daily",
      priority: 0.7,
    }));

    const collectionRoutes = collectionHandles.map((handle) => ({
      url: `${siteUrl}/collections/${encodeURIComponent(handle)}`,
      changeFrequency: "daily",
      priority: 0.7,
    }));

    return [...staticRoutes, ...productRoutes, ...collectionRoutes];
  } catch {
    return staticRoutes;
  }
}
