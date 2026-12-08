"use client";

import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images = [],
  title = "Product",
  activeImageUrl,
  onSelectImage,
}) {
  if (!images.length) {
    return (
      <Card className="flex aspect-[4/5] w-full items-center justify-center gap-0 bg-(--storefront-surface-media) py-0 text-muted-foreground shadow-none">
        <ShoppingBag className="size-12 opacity-40" />
      </Card>
    );
  }

  const currentImage =
    images.find((img) => img.url === activeImageUrl) || images[0];

  return (
    <div className="space-y-4">
      <Card className="relative aspect-[4/5] w-full gap-0 bg-(--storefront-surface-media) py-0 shadow-(--storefront-shadow-card)">
        <Image
          src={currentImage.url}
          alt={currentImage.altText || title}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </Card>

      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-3">
          {images.map((image, idx) => {
            const isSelected = image.url === currentImage.url;
            return (
              <button
                key={`${image.url}-${idx}`}
                type="button"
                onClick={() => onSelectImage?.(image.url)}
                aria-label={`View image ${idx + 1} of ${title}`}
                className={cn(
                  "relative aspect-square overflow-hidden rounded-(--storefront-radius-control) border border-border bg-(--storefront-surface-media) transition-all",
                  isSelected
                    ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                    : "opacity-70 hover:opacity-100"
                )}
              >
                <Image
                  src={image.url}
                  alt={image.altText || `${title} thumbnail ${idx + 1}`}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
