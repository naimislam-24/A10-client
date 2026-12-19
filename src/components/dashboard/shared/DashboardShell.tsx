"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import DashboardSidebar from "@/components/dashboard/shared/DashboardSidebar";
import { Notifications } from "@/components/dashboard/shared/Notifications";
import { UserDropdown } from "@/components/dashboard/shared/UserDropdown";
import {
  getRoleFromPathname,
  rolePageMeta,
} from "@/components/dashboard/shared/roles";

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const role = getRoleFromPathname(pathname);
  const meta = rolePageMeta[role];
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-sidebar-border lg:block">
        <DashboardSidebar key={role} role={role} />
      </aside>

      {/* Mobile sidebar */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          mobileOpen ? "pointer-events-auto" : "pointer-events-none"
        )}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className={cn(
            "absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity",
            mobileOpen ? "opacity-100" : "opacity-0"
          )}
        />
        <aside
          className={cn(
            "absolute inset-y-0 left-0 w-64 max-w-[85vw] border-r border-sidebar-border shadow-xl transition-transform duration-300",
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <DashboardSidebar
            key={role}
            role={role}
            onNavigate={() => setMobileOpen(false)}
          />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="absolute -right-11 top-3 flex size-8 items-center justify-center rounded-full bg-white text-gray-700 shadow-md dark:bg-gray-800 dark:text-gray-200"
          >
            <X className="size-4" />
          </button>
        </aside>
      </div>

      <div className="lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
          >
            <Menu className="size-4" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-muted-foreground sm:block">
              {meta.description}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <label className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search patients, doctors…"
                className="h-9 w-56 rounded-lg border border-border bg-muted/50 pl-8 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-emerald-500 focus:bg-background lg:w-64"
              />
            </label>

            <ThemeToggle />

            <Notifications role={role} />

            <div className="mx-1 hidden h-6 w-px bg-border sm:block" />

            <UserDropdown
              role={role}
              userName={meta.name}
            />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
