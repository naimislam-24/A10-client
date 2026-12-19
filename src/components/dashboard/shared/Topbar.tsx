"use client";

import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Breadcrumbs } from "@/components/dashboard/shared/Breadcrumbs";
import { DashboardMobileSidebar } from "@/components/dashboard/shared/DashboardSidebar";
import { Notifications } from "@/components/dashboard/shared/Notifications";
import { UserDropdown } from "@/components/dashboard/shared/UserDropdown";
import { useDashboardRole } from "@/hooks/use-dashboard-role";

export function Topbar() {
  const role = useDashboardRole();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <DashboardMobileSidebar role={role} />

        <div className="min-w-0 flex-1">
          <Breadcrumbs />
        </div>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          <ThemeToggle />
          <Notifications role={role} />
          <UserDropdown role={role} />
        </div>
      </div>
    </header>
  );
}
