import { Suspense } from "react";
import Link from "next/link";
import { Package, Search, X } from "lucide-react";
import { getProducts } from "@/lib/shopify";
import { sanitizeSearchQuery } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Input } from "@/components/ui/input";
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

export const metadata = {
  title: "All Products",
  description: "Browse every published product from our Shopify store.",
};

const SORT_OPTIONS = [
  { value: "CREATED_AT", label: "Newest", sortKey: "CREATED_AT", reverse: true },
  { value: "BEST_SELLING", label: "Best Selling", sortKey: "BEST_SELLING", reverse: false },
  { value: "PRICE_ASC", label: "Price: Low to High", sortKey: "PRICE", reverse: false },
  { value: "PRICE_DESC", label: "Price: High to Low", sortKey: "PRICE", reverse: true },
  { value: "TITLE", label: "Title: A–Z", sortKey: "TITLE", reverse: false },
];

const PAGE_SIZE = 12;

export default async function ProductsPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const queryText =
    typeof resolvedParams?.q === "string" ? resolvedParams.q.trim() : "";
  const after =
    typeof resolvedParams?.after === "string" ? resolvedParams.after : null;
  const before =
    typeof resolvedParams?.before === "string" ? resolvedParams.before : null;
  const sortParam =
    typeof resolvedParams?.sort === "string"
      ? resolvedParams.sort
      : "CREATED_AT";

  const activeSort =
    SORT_OPTIONS.find((opt) => opt.value === sortParam) || SORT_OPTIONS[0];

  const { products, pageInfo } = await getProducts({
    first: PAGE_SIZE,
    after: before ? null : after,
    last: before ? PAGE_SIZE : null,
    before,
    sortKey: activeSort.sortKey,
    reverse: activeSort.reverse,
    query: sanitizeSearchQuery(queryText),
  });

  function buildPageHref({ nextAfter = null, nextBefore = null } = {}) {
    const params = new URLSearchParams();
    if (queryText) params.set("q", queryText);
    if (activeSort.value !== "CREATED_AT") {
      params.set("sort", activeSort.value);
    }
    if (nextAfter) params.set("after", nextAfter);
    if (nextBefore) params.set("before", nextBefore);
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  return (
    <div className="storefront-container storefront-section">
      <div className="mb-8 flex flex-col gap-6 border-b border-border pb-8">
        <div className="space-y-2">
          <h1 className="storefront-heading text-3xl font-semibold sm:text-4xl">
            {queryText ? `Search: "${queryText}"` : "All Products"}
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            Every published product available in our Shopify catalogue.
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <form
            action="/products"
            method="GET"
            className="flex w-full max-w-md items-center gap-2"
          >
            {activeSort.value !== "CREATED_AT" && (
              <input type="hidden" name="sort" value={activeSort.value} />
            )}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                name="q"
                defaultValue={queryText}
                placeholder="Search products..."
                className="pl-9"
              />
            </div>
            <Button type="submit" variant="secondary">
              Search
            </Button>
            {queryText && (
              <Link
                href={
                  activeSort.value !== "CREATED_AT"
                    ? `/products?sort=${activeSort.value}`
                    : "/products"
                }
                aria-label="Clear search"
                className={buttonVariants({ variant: "ghost", size: "icon" })}
              >
                <X className="size-4" />
              </Link>
            )}
          </form>

          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {products.length} {products.length === 1 ? "product" : "products"}
            </span>
            <Suspense fallback={null}>
              <ProductSortSelect
                basePath="/products"
                options={SORT_OPTIONS}
                currentSort={activeSort.value}
              />
            </Suspense>
          </div>
        </div>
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
            <EmptyTitle>No matching products found</EmptyTitle>
            <EmptyDescription>
              Try adjusting your search keywords or browse all available
              products.
            </EmptyDescription>
          </EmptyHeader>
          {queryText && (
            <EmptyContent>
              <Link
                href="/products"
                className={buttonVariants({ variant: "outline" })}
              >
                Reset Filters
              </Link>
            </EmptyContent>
          )}
        </Empty>
      )}
    </div>
  );
}
