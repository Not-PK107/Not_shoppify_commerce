import Link from "next/link";
import { Layers } from "lucide-react";
import { getCollections } from "@/lib/shopify";
import {
  Empty,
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
import { CollectionCard } from "@/components/collection/CollectionCard";

export const metadata = {
  title: "Collections",
  description: "Explore curated product collections.",
};

const PAGE_SIZE = 12;

export default async function CollectionsPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const after =
    typeof resolvedParams?.after === "string" ? resolvedParams.after : null;
  const before =
    typeof resolvedParams?.before === "string" ? resolvedParams.before : null;

  const { collections, pageInfo } = await getCollections({
    first: PAGE_SIZE,
    after: before ? null : after,
    last: before ? PAGE_SIZE : null,
    before,
  });

  return (
    <div className="storefront-container storefront-section">
      <div className="mb-10 space-y-2 border-b border-border pb-8">
        <h1 className="storefront-heading text-3xl font-semibold sm:text-4xl">
          Collections
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Browse curated product groupings managed directly in Shopify.
        </p>
      </div>

      {collections.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>

          {(pageInfo.hasPreviousPage || pageInfo.hasNextPage) && (
            <Pagination className="mt-12 border-t pt-6">
              <PaginationContent className="w-full justify-between">
                <PaginationItem>
                  {pageInfo.hasPreviousPage && pageInfo.startCursor ? (
                    <PaginationPrevious
                      href={`/collections?before=${encodeURIComponent(pageInfo.startCursor)}`}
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
                      href={`/collections?after=${encodeURIComponent(pageInfo.endCursor)}`}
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
              <Layers />
            </EmptyMedia>
            <EmptyTitle>No collections available</EmptyTitle>
            <EmptyDescription>
              Publish collections to your Shopify Storefront channel to view
              them here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  );
}
