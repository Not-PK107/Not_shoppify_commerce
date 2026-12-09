import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Package } from "lucide-react";
import { getCollectionProducts } from "@/lib/shopify";
import { stripHtml } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card } from "@/components/ui/card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductSortSelect } from "@/components/product/ProductSortSelect";

const COLLECTION_SORT_OPTIONS = [
  { value: "COLLECTION_DEFAULT", label: "Featured", sortKey: "COLLECTION_DEFAULT", reverse: false },
  { value: "BEST_SELLING", label: "Best Selling", sortKey: "BEST_SELLING", reverse: false },
  { value: "CREATED", label: "Newest", sortKey: "CREATED", reverse: true },
  { value: "PRICE_ASC", label: "Price: Low to High", sortKey: "PRICE", reverse: false },
  { value: "PRICE_DESC", label: "Price: High to Low", sortKey: "PRICE", reverse: true },
  { value: "TITLE", label: "Title: A–Z", sortKey: "TITLE", reverse: false },
];

const PAGE_SIZE = 12;

export async function generateMetadata({ params }) {
  const { handle } = await params;
  const collection = await getCollectionProducts({ handle });

  if (!collection) {
    return { title: "Collection Not Found" };
  }

  const title = collection.seo?.title || collection.title;
  const description =
    collection.seo?.description ||
    stripHtml(collection.description).slice(0, 160) ||
    collection.title;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      ...(collection.image?.url
        ? {
            images: [
              {
                url: collection.image.url,
                alt: collection.image.altText || collection.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(collection.image?.url ? { images: [collection.image.url] } : {}),
    },
  };
}

export default async function CollectionDetailPage({ params, searchParams }) {
  const { handle } = await params;
  const resolvedSearchParams = await searchParams;
  const after =
    typeof resolvedSearchParams?.after === "string"
      ? resolvedSearchParams.after
      : null;
  const before =
    typeof resolvedSearchParams?.before === "string"
      ? resolvedSearchParams.before
      : null;
  const sortParam =
    typeof resolvedSearchParams?.sort === "string"
      ? resolvedSearchParams.sort
      : "COLLECTION_DEFAULT";

  const activeSort =
    COLLECTION_SORT_OPTIONS.find((opt) => opt.value === sortParam) ||
    COLLECTION_SORT_OPTIONS[0];

  const collection = await getCollectionProducts({
    handle,
    first: PAGE_SIZE,
    after: before ? null : after,
    last: before ? PAGE_SIZE : null,
    before,
    sortKey: activeSort.sortKey,
    reverse: activeSort.reverse,
  });

  if (!collection) {
    notFound();
  }

  const products = collection.products?.items || [];
  const pageInfo = collection.products?.pageInfo || {
    hasNextPage: false,
    hasPreviousPage: false,
    startCursor: null,
    endCursor: null,
  };

  function buildPageHref({ nextAfter = null, nextBefore = null } = {}) {
    const query = new URLSearchParams();
    if (activeSort.value !== "COLLECTION_DEFAULT") {
      query.set("sort", activeSort.value);
    }
    if (nextAfter) query.set("after", nextAfter);
    if (nextBefore) query.set("before", nextBefore);
    const qs = query.toString();
    return qs ? `/collections/${handle}?${qs}` : `/collections/${handle}`;
  }

  return (
    <div className="storefront-container py-8 lg:py-12">
      <Breadcrumb className="mb-6">
        <BreadcrumbList className="text-xs sm:text-sm">
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/collections" />}>
              Collections
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="truncate font-medium">
              {collection.title}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Collection Header */}
      <Card className="storefront-surface-hero mb-10 gap-0 py-0 shadow-(--storefront-shadow-card)">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="space-y-3 p-6 sm:p-8 md:col-span-8 lg:p-10">
            <p className="storefront-kicker">Collection</p>
            <h1 className="storefront-heading text-3xl font-semibold sm:text-4xl">
              {collection.title}
            </h1>
            {collection.description && (
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {collection.description}
              </p>
            )}
          </div>

          {collection.image?.url && (
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted md:col-span-4 md:h-full md:min-h-48">
              <Image
                src={collection.image.url}
                alt={collection.image.altText || collection.title}
                fill
                priority
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover"
              />
            </div>
          )}
        </div>
      </Card>

      {/* Controls */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Showing {products.length} {products.length === 1 ? "product" : "products"}
        </p>

        <Suspense fallback={null}>
          <ProductSortSelect
            basePath={`/collections/${handle}`}
            options={COLLECTION_SORT_OPTIONS}
            currentSort={activeSort.value}
          />
        </Suspense>
      </div>

      {products.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {(pageInfo.hasPreviousPage || pageInfo.hasNextPage) && (
            <Pagination className="mt-12 border-t pt-6">
              <PaginationContent className="w-full justify-between">
                <PaginationItem>
                  {pageInfo.hasPreviousPage && pageInfo.startCursor ? (
                    <PaginationPrevious
                      href={buildPageHref({ nextBefore: pageInfo.startCursor })}
                      text="Previous Page"
                      className="border border-border"
                    />
                  ) : (
                    <span />
                  )}
                </PaginationItem>
                <PaginationItem>
                  {pageInfo.hasNextPage && pageInfo.endCursor ? (
                    <PaginationNext
                      href={buildPageHref({ nextAfter: pageInfo.endCursor })}
                      text="Next Page"
                      className="border border-border"
                    />
                  ) : null}
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      ) : (
        <Empty className="border py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Package />
            </EmptyMedia>
            <EmptyTitle>No products in this collection yet</EmptyTitle>
            <EmptyDescription>
              Check back soon or explore our full product catalogue.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link
              href="/products"
              className={buttonVariants({ variant: "outline" })}
            >
              Browse All Products
            </Link>
          </EmptyContent>
        </Empty>
      )}
    </div>
  );
}
