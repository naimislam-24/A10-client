"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LifeBuoy,
  PanelLeft,
  ShieldCheck,
  Stethoscope,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { CareSyncLogo } from "@/components/layout/CareSyncLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  dashboardBreadcrumbLabels,
  dashboardNavigation,
  getRoleFromPathname,
  roleMeta,
} from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

const roleIcons: Record<UserRole, LucideIcon> = {
  admin: ShieldCheck,
  doctor: Stethoscope,
  patient: UserRound,
};

interface SidebarContentProps {
  role?: UserRole | null;
  onNavigate?: () => void;
}

function SidebarLink({
  href,
  active,
  icon: Icon,
  label,
  description,
  onNavigate,
}: {
  href: string;
  active: boolean;
  icon: LucideIcon;
  label: string;
  description?: string;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all outline-none focus-visible:ring-3 focus-visible:ring-sidebar-ring/50",
        active
          ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
          : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
      )}
    >
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
          active
            ? "bg-white/15 text-sidebar-primary-foreground"
            : "bg-sidebar-accent text-sidebar-accent-foreground group-hover:bg-background/70"
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{label}</span>
        {description && (
          <span
            className={cn(
              "mt-0.5 block truncate text-[11px]",
              active
                ? "text-sidebar-primary-foreground/75"
                : "text-muted-foreground"
            )}
          >
            {description}
          </span>
        )}
      </span>
    </Link>
  );
}

export function SidebarContent({ role, onNavigate }: SidebarContentProps) {
  const pathname = usePathname();
  const activeRole = role ?? getRoleFromPathname(pathname);

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 shrink-0 items-center border-b border-sidebar-border px-4">
        <CareSyncLogo compact />
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {activeRole ? (
          <RoleNavigation role={activeRole} pathname={pathname} onNavigate={onNavigate} />
        ) : (
          <PortalNavigation pathname={pathname} onNavigate={onNavigate} />
        )}
      </div>

      <div className="space-y-1 border-t border-sidebar-border p-3">
        <SidebarLink
          href="/"
          active={false}
          icon={Home}
          label="Back to website"
          onNavigate={onNavigate}
        />
        <SidebarLink
          href="/contact"
          active={false}
          icon={LifeBuoy}
          label="Help & support"
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}

function RoleNavigation({
  role,
  pathname,
  onNavigate,
}: {
  role: UserRole;
  pathname: string;
  onNavigate?: () => void;
}) {
  const meta = roleMeta[role];
  const RoleIcon = roleIcons[role];
  const items = dashboardNavigation[role];

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-primary/15 bg-primary/5 p-3">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <RoleIcon className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-foreground">
              {meta.workspace}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {meta.label} access
            </p>
          </div>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          {meta.description}
        </p>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between px-2">
          <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Workspace
          </p>
          <Badge variant="outline" className="h-5 px-1.5 text-[10px]">
            {items.length} pages
          </Badge>
        </div>
        <nav aria-label={`${meta.label} navigation`} className="space-y-1">
          {items.map((item) => {
            const hrefSegments = item.href.split("/").filter(Boolean);
            const active =
              pathname === item.href ||
              (hrefSegments.length > 2 &&
                pathname.startsWith(`${item.href}/`));

            return (
              <SidebarLink
                key={item.href}
                href={item.href}
                active={active}
                icon={item.icon}
                label={item.label}
                description={item.description}
                onNavigate={onNavigate}
              />
            );
          })}
        </nav>
      </div>
    </div>
  );
}

function PortalNavigation({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const portals: UserRole[] = ["admin", "doctor", "patient"];

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-primary/15 bg-primary/5 p-3">
        <p className="text-xs font-semibold text-foreground">
          CareSync Workspace
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          Choose a portal to preview role-specific navigation and tools.
        </p>
      </div>

      <nav aria-label="Portal navigation" className="space-y-1">
        {portals.map((role) => {
          const meta = roleMeta[role];
          const Icon = roleIcons[role];
          const active = pathname.startsWith(`/dashboard/${role}`);

          return (
            <SidebarLink
              key={role}
              href={meta.dashboardPath}
              active={active}
              icon={Icon}
              label={meta.workspace}
              description={meta.label}
              onNavigate={onNavigate}
            />
          );
        })}
      </nav>

      <div className="px-2">
        <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Available modules
        </p>
        <ul className="mt-2 space-y-1.5 text-[11px] text-muted-foreground">
          {Object.values(dashboardBreadcrumbLabels)
            .filter(
              (label) =>
                label !== "Dashboard" &&
                label !== "Admin" &&
                label !== "Doctor" &&
                label !== "Patient"
            )
            .slice(0, 6)
            .map((label) => (
              <li key={label} className="flex items-center gap-2">
                <span className="size-1 rounded-full bg-primary/60" />
                {label}
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}

export function DashboardSidebar({
  role,
  onNavigate,
}: {
  role?: UserRole | null;
  onNavigate?: () => void;
}) {
  return <SidebarContent role={role} onNavigate={onNavigate} />;
}

export default DashboardSidebar;

export function DashboardMobileSidebar({
  role,
}: {
  role?: UserRole | null;
}) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();
  const activeRole = role ?? getRoleFromPathname(pathname);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="rounded-lg lg:hidden"
            aria-label="Open dashboard navigation"
          />
        }
      >
        <PanelLeft className="size-5" />
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-[86vw] max-w-[19rem] gap-0 p-0"
      >
        <SheetHeader className="sr-only">
          <SheetTitle>Dashboard navigation</SheetTitle>
          <SheetDescription>
            Navigate through your CareSync dashboard workspace.
          </SheetDescription>
        </SheetHeader>
        <SidebarContent
          role={activeRole}
          onNavigate={() => setOpen(false)}
        />
      </SheetContent>
    </Sheet>
  );
}
