"use client";

import Link from "next/link";
import {
  ChevronDown,
  Home,
  LayoutDashboard,
  LogOut,
  UserRound,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { roleMeta } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

interface UserDropdownProps {
  role?: UserRole | null;
  userName?: string;
  userEmail?: string;
}

export function UserDropdown({
  role = null,
  userName,
  userEmail,
}: UserDropdownProps) {
  const meta = role ? roleMeta[role] : null;
  const name = userName || meta?.defaultUser.name || "CareSync Account";
  const email =
    userEmail || meta?.defaultUser.email || "Select a portal to explore";
  const initials =
    meta?.defaultUser.initials ||
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") ||
    "CS";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "h-10 gap-2 rounded-full px-1.5 sm:pr-2.5"
        )}
        aria-label="Open account menu"
      >
        <Avatar size="sm">
          <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-32 flex-col items-start leading-none md:flex">
          <span className="max-w-full truncate text-xs font-semibold text-foreground">
            {name}
          </span>
          <span className="mt-1 max-w-full truncate text-[10px] text-muted-foreground">
            {meta?.label ?? "Workspace"}
          </span>
        </span>
        <ChevronDown className="hidden size-3.5 text-muted-foreground md:block" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar>
            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{email}</p>
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href="/profile" />}>
            <UserRound className="size-4" />
            My Profile
          </DropdownMenuItem>
          <DropdownMenuItem
            render={
              <Link href={meta?.dashboardPath ?? "/dashboard"} />
            }
          >
            <LayoutDashboard className="size-4" />
            {meta?.workspace ?? "Workspace overview"}
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/" />}>
            <Home className="size-4" />
            CareSync Home
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          render={<Link href="/login" />}
          variant="destructive"
        >
          <LogOut className="size-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
