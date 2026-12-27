"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  Home,
  LifeBuoy,
  PanelLeft,
  ShieldCheck,
  Stethoscope,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { CareSyncLogo } from "@/components/layout/CareSyncLogo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { useSession } from "@/lib/auth-client";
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

function getInitials(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "CS"
  );
}

function normalizeSidebarRole(value: unknown): UserRole | null {
  const role = String(value ?? "").trim().toLowerCase();

  return role === "admin" || role === "doctor" || role === "patient"
    ? role
    : null;
}

/**
 * Signed-in user card shown at the top of every dashboard sidebar. Replaces
 * the old static role/portal card and links every role to Profile Settings.
 */
function SidebarProfile({
  role,
  onNavigate,
}: {
  role?: UserRole | null;
  onNavigate?: () => void;
}) {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  if (isPending) {
    return (
      <div
        aria-hidden="true"
        className="flex items-center gap-3 rounded-xl border border-sidebar-border bg-sidebar-accent/50 p-3"
      >
        <span className="size-10 shrink-0 animate-pulse rounded-full bg-muted" />
        <span className="min-w-0 flex-1 space-y-2">
          <span className="block h-3.5 w-28 animate-pulse rounded bg-muted" />
          <span className="block h-3 w-20 animate-pulse rounded bg-muted" />
        </span>
      </div>
    );
  }

  if (!user) return null;

  const activeRole = role ?? normalizeSidebarRole(user.role);
  const roleLabel = activeRole ? roleMeta[activeRole].label : "Account";
  const name = user.name || "CareSync User";
  const image = user.image || undefined;

  return (
    <Link
      href="/profile"
      onClick={onNavigate}
      aria-label={`View profile for ${name}`}
      className="group flex items-center gap-3 rounded-xl border border-sidebar-border bg-sidebar-accent/60 p-3 transition-colors outline-none hover:border-primary/25 hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-sidebar-ring/50"
    >
      <Avatar className="size-10 shrink-0 ring-2 ring-primary/15 ring-offset-2 ring-offset-sidebar">
        {image && <AvatarImage src={image} alt={name} />}
        <AvatarFallback className="bg-brand-gradient text-xs font-semibold text-primary-foreground">
          {getInitials(name)}
        </AvatarFallback>
      </Avatar>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-sidebar-foreground">
          {name}
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
          <span className="truncate">{roleLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-0.5 text-primary">
            <UserRound className="size-3" />
            View Profile
          </span>
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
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
        <div className="space-y-5">
          <SidebarProfile role={activeRole} onNavigate={onNavigate} />
          {activeRole ? (
            <RoleNavigation role={activeRole} pathname={pathname} onNavigate={onNavigate} />
          ) : (
            <PortalNavigation pathname={pathname} onNavigate={onNavigate} />
          )}
        </div>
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
  const items = dashboardNavigation[role];

  return (
    <div className="space-y-5">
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
