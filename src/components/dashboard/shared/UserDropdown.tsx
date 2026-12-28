"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  UserRound,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut, useSession } from "@/lib/auth-client";
import { dashboardHomeForRole, roleMeta } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

interface UserDropdownProps {
  role?: UserRole | null;
  userName?: string;
  userEmail?: string;
}

function normalizeRole(value: unknown): UserRole | null {
  const candidate = String(value ?? "").trim().toLowerCase() as UserRole;

  return candidate in roleMeta ? candidate : null;
}

export function UserDropdown({
  role = null,
  userName,
  userEmail,
}: UserDropdownProps) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const user = session?.user;

  if (isPending) {
    return (
      <span
        aria-hidden="true"
        className="block size-10 animate-pulse rounded-full bg-muted"
      />
    );
  }

  if (!user) {
    return (
      <Link
        href="/sign-in"
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "gap-1.5",
        )}
      >
        <LogIn className="size-4" />
        Sign In
      </Link>
    );
  }

  const activeRole = normalizeRole(user.role) ?? role;
  const meta = activeRole ? roleMeta[activeRole] : null;
  const name = userName || user.name || "CareSync Account";
  const email = userEmail || user.email || "";
  const image = user.image || undefined;
  const initials =
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "CS";

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace("/sign-in");
      router.refresh();
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "h-10 gap-2 rounded-full px-1.5 sm:pr-2.5",
        )}
        aria-label={`Open account menu for ${name}`}
      >
        <Avatar size="sm">
          {image && <AvatarImage src={image} alt={name} />}
          <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-32 flex-col items-start leading-none md:flex">
          <span className="max-w-full truncate text-xs font-semibold text-foreground">
            {name}
          </span>
          <span className="mt-1 max-w-full truncate text-[10px] text-muted-foreground">
            {meta?.label ?? "Account"}
          </span>
        </span>
        <ChevronDown className="hidden size-3.5 text-muted-foreground md:block" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar>
            {image && <AvatarImage src={image} alt={name} />}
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
            render={<Link href={dashboardHomeForRole(activeRole)} />}
          >
            <LayoutDashboard className="size-4" />
            Dashboard
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          onClick={() => void handleSignOut()}
        >
          <LogOut className="size-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
