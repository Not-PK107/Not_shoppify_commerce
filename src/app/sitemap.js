import { getCollections, getProducts } from "@/lib/shopify";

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
    const [productsResult, collectionsResult] = await Promise.allSettled([
      getProducts({ first: 100 }),
      getCollections({ first: 100 }),
    ]);

    const productRoutes =
      productsResult.status === "fulfilled"
        ? productsResult.value.products.map((product) => ({
            url: `${siteUrl}/products/${encodeURIComponent(product.handle)}`,
            changeFrequency: "daily",
            priority: 0.7,
          }))
        : [];

    const collectionRoutes =
      collectionsResult.status === "fulfilled"
        ? collectionsResult.value.collections.map((collection) => ({
            url: `${siteUrl}/collections/${encodeURIComponent(collection.handle)}`,
            changeFrequency: "daily",
            priority: 0.7,
          }))
        : [];

    return [...staticRoutes, ...productRoutes, ...collectionRoutes];
  } catch {
    return staticRoutes;
  }
}
