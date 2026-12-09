"use client";

import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export function StorefrontBreadcrumb({ items = [], current, className }) {
  return (
    <Breadcrumb className={className}>
      <BreadcrumbList className="text-xs sm:text-sm">
        {items.map((item) => (
          <span key={item.href} className="inline-flex items-center gap-1.5 sm:gap-2.5">
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href={item.href} />}>
                {item.label}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </span>
        ))}
        <BreadcrumbItem>
          <BreadcrumbPage className="truncate font-medium">
            {current}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
