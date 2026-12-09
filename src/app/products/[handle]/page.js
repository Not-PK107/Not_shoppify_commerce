import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProductByHandle } from "@/lib/shopify";
import { stripHtml } from "@/lib/format";
import { StorefrontBreadcrumb } from "@/components/layout/StorefrontBreadcrumb";
import { ProductDetailsClient } from "@/components/product/ProductDetailsClient";
import { RelatedProducts } from "@/components/product/RelatedProducts";

export async function generateMetadata({ params }) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  if (!product) {
    return { title: "Product Not Found" };
  }

  const title = product.seo?.title || product.title;
  const description =
    product.seo?.description ||
    stripHtml(product.description).slice(0, 160) ||
    product.title;
  const image = product.featuredImage || product.images?.[0];

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      ...(image?.url
        ? {
            images: [
              {
                url: image.url,
                alt: image.altText || product.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(image?.url ? { images: [image.url] } : {}),
    },
  };
}

export default async function ProductDetailPage({ params }) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  if (!product) {
    notFound();
  }

  return (
    <div className="storefront-container py-8 lg:py-12">
      <StorefrontBreadcrumb
        className="mb-8"
        items={[
          { href: "/", label: "Home" },
          { href: "/products", label: "All Products" },
        ]}
        current={product.title}
      />

      <ProductDetailsClient key={product.id} product={product} />

      <Suspense fallback={null}>
        <RelatedProducts productId={product.id} />
      </Suspense>
    </div>
  );
}
