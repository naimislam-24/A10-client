"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  dashboardBreadcrumbLabels,
  getRoleFromPathname,
  roleMeta,
} from "@/lib/navigation";

function formatSegment(segment: string) {
  return segment
    .split("-")
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(" ");
}

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const items: { label: string; href: string }[] = [];

  if (segments[0] === "dashboard") {
    items.push({ label: "Dashboard", href: "/dashboard" });

    const role = getRoleFromPathname(pathname);
    if (role) {
      items.push({
        label: roleMeta[role].label,
        href: roleMeta[role].dashboardPath,
      });
    }

    if (segments.length >= 3) {
      const fullPath = `/${segments.slice(0, 3).join("/")}`;
      items.push({
        label:
          dashboardBreadcrumbLabels[fullPath] ?? formatSegment(segments[2]),
        href: fullPath,
      });
    }
  } else {
    let currentPath = "";
    for (const segment of segments) {
      currentPath += `/${segment}`;
      items.push({
        label: formatSegment(segment),
        href: currentPath,
      });
    }
  }

  const uniqueItems = items.filter(
    (item, index, all) =>
      index === 0 || item.href !== all[index - 1]?.href
  );

  if (uniqueItems.length === 0) return null;

  return (
    <Breadcrumb>
      <BreadcrumbList className="flex-nowrap overflow-hidden">
        {uniqueItems.map((item, index) => {
          const isLast = index === uniqueItems.length - 1;
          const isDashboardRoot =
            item.href === "/dashboard" && index === 0;

          return (
            <BreadcrumbItem
              key={`${item.href}-${index}`}
              className="min-w-0 shrink-0 last:min-w-0 last:shrink"
            >
              {isLast ? (
                <BreadcrumbPage className="truncate">
                  {isDashboardRoot && (
                    <Home className="mr-1 inline size-3.5" />
                  )}
                  {item.label}
                </BreadcrumbPage>
              ) : (
                <>
                  <BreadcrumbLink
                    render={
                      <Link
                        href={
                          item.href === "/dashboard" &&
                          getRoleFromPathname(pathname)
                            ? roleMeta[getRoleFromPathname(pathname)!]
                                .dashboardPath
                            : item.href
                        }
                      />
                    }
                    className="inline-flex items-center gap-1"
                  >
                    {isDashboardRoot && <Home className="size-3.5" />}
                    <span className="truncate">{item.label}</span>
                  </BreadcrumbLink>
                  <BreadcrumbSeparator>
                    <span className="text-muted-foreground/50">/</span>
                  </BreadcrumbSeparator>
                </>
              )}
            </BreadcrumbItem>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
