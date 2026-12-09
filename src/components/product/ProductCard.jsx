"use client";

import Image from "next/image";
import { StorefrontLink as Link } from "@/components/layout/StorefrontLink";
import { ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { formatMoney } from "@/lib/format";

export function ProductCard({ product }) {
  if (!product) return null;

  const primaryImage = product.featuredImage || product.images?.[0];
  const secondaryImage = product.images?.[1];
  const minPrice = product.priceRange?.minVariantPrice;
  const maxPrice = product.priceRange?.maxVariantPrice;
  const firstVariant = product.variants?.[0];
  const compareAtPrice =
    firstVariant &&
    minPrice &&
    Number(firstVariant.price?.amount) === Number(minPrice.amount)
      ? firstVariant.compareAtPrice
      : minPrice?.amount === maxPrice?.amount
        ? product.compareAtPriceRange?.minVariantPrice
        : null;

  const isOnSale =
    compareAtPrice &&
    minPrice &&
    Number(compareAtPrice.amount) > Number(minPrice.amount);

  return (
    <Link
      href={`/products/${encodeURIComponent(product.handle)}`}
      className="group block h-full"
    >
      <Card className="h-full gap-0 py-0 shadow-(--storefront-shadow-card) transition-all duration-200 hover:ring-ring/60 hover:shadow-(--storefront-shadow-card-hover)">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-(--storefront-surface-media)">
          {primaryImage?.url ? (
            <>
              <Image
                src={primaryImage.url}
                alt={primaryImage.altText || product.title}
                fill
                sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
                className={
                  secondaryImage?.url
                    ? "object-cover transition-all duration-500 group-hover:scale-105 group-hover:opacity-0"
                    : "object-cover transition-transform duration-500 group-hover:scale-105"
                }
              />
              {secondaryImage?.url && (
                <Image
                  src={secondaryImage.url}
                  alt={secondaryImage.altText || product.title}
                  fill
                  sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
                  className="object-cover opacity-0 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <ShoppingBag className="size-8 opacity-40" />
            </div>
          )}

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {!product.availableForSale && (
              <Badge variant="secondary" className="bg-background/90 backdrop-blur-xs">
                Sold out
              </Badge>
            )}
            {product.availableForSale && isOnSale && <Badge>Sale</Badge>}
          </div>
        </div>

        <CardContent className="flex flex-1 flex-col justify-between gap-2 px-(--card-spacing) py-(--card-spacing)">
          <div className="space-y-1">
            {(product.vendor || product.productType) && (
              <p className="storefront-kicker">
                {product.productType || product.vendor}
              </p>
            )}
            <CardTitle className="line-clamp-2 text-sm leading-snug transition-colors group-hover:text-primary group-hover:underline group-hover:underline-offset-4">
              {product.title}
            </CardTitle>
          </div>

          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-sm font-semibold tabular-nums">
              {formatMoney(minPrice)}
            </span>
            {isOnSale && (
              <span className="text-xs text-muted-foreground line-through tabular-nums">
                {formatMoney(compareAtPrice)}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
