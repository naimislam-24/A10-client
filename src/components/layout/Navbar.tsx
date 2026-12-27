// "use client";

// import * as React from "react";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { LayoutDashboard, LogIn, Menu, UserRound } from "lucide-react";
// import { CareSyncLogo } from "@/components/layout/CareSyncLogo";
// import { ThemeToggle } from "@/components/layout/ThemeToggle";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import { Badge } from "@/components/ui/badge";
// import { Button, buttonVariants } from "@/components/ui/button";
// import {
//   Sheet,
//   SheetContent,
//   SheetDescription,
//   SheetHeader,
//   SheetTitle,
//   SheetTrigger,
// } from "@/components/ui/sheet";
// import { publicNavigation, roleMeta } from "@/lib/navigation";
// import { cn } from "@/lib/utils";
// import type { UserRole } from "@/types";
// import { useSession } from "@/lib/auth-client";

// interface NavbarProps {
//   role?: UserRole | null;
//   userName?: string;
// }

// function isActiveRoute(pathname: string, href: string) {
//   if (href === "/") return pathname === "/";
//   return pathname === href || pathname.startsWith(`${href}/`);
// }

// function getInitials(name: string) {
//   return name
//     .split(" ")
//     .filter(Boolean)
//     .slice(0, 2)
//     .map((part) => part[0]?.toUpperCase())
//     .join("");
// }

// export function Navbar({ role = null, userName }: NavbarProps) {
//   const { data: session } = useSession();

//   const user = session?.user;
//   // console.log("Sessss", user);

//   const pathname = usePathname();
//   const [mobileOpen, setMobileOpen] = React.useState(false);

//   const profile = role ? roleMeta[role] : null;
//   const displayName = userName || profile?.defaultUser.name || "";

//   return (
//     <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/80 backdrop-blur-xl">
//       <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
//         <CareSyncLogo />

//         <nav
//           aria-label="Main navigation"
//           className="hidden items-center gap-0.5 lg:flex"
//         >
//           {publicNavigation.map((item) => {
//             const active = isActiveRoute(pathname, item.href);
//             return (
//               <Link
//                 key={item.href}
//                 href={item.href}
//                 aria-current={active ? "page" : undefined}
//                 className={cn(
//                   "rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
//                   active
//                     ? "bg-primary/10 text-primary"
//                     : "text-muted-foreground hover:bg-muted hover:text-foreground",
//                 )}
//               >
//                 {item.label}
//               </Link>
//             );
//           })}
//         </nav>

//         <div className="flex items-center gap-1.5 sm:gap-2">
//           <ThemeToggle className="hidden sm:inline-flex" />

//           {role && profile ? (
//             <div className="hidden items-center gap-2 lg:flex">
//               <Badge variant="secondary" className="hidden xl:inline-flex">
//                 {profile.label}
//               </Badge>
//               <Link
//                 href={profile.dashboardPath}
//                 className={buttonVariants({ size: "sm" })}
//               >
//                 <LayoutDashboard className="size-4" />
//                 Dashboard
//               </Link>
//               <Link
//                 href="/profile"
//                 aria-label="Open my profile"
//                 className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
//               >
//                 <Avatar size="sm">
//                   <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
//                     {getInitials(displayName) || "CS"}
//                   </AvatarFallback>
//                 </Avatar>
//               </Link>
//             </div>
//           ) : (
//             <div className="hidden items-center gap-2 lg:flex">
//               <Link
//                 href="/sign-up"
//                 className={buttonVariants({ variant: "ghost", size: "sm" })}
//               >
//                 Log in
//               </Link>
//               <Link href="/register" className={buttonVariants({ size: "sm" })}>
//                 Get Started
//               </Link>
//             </div>
//           )}

//           <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
//             <SheetTrigger
//               render={
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="rounded-full lg:hidden"
//                   aria-label="Open navigation menu"
//                 />
//               }
//             >
//               <Menu className="size-5" />
//             </SheetTrigger>
//             <SheetContent side="right" className="w-[88vw] max-w-sm p-0">
//               <SheetHeader className="border-b border-border/70 p-4">
//                 <SheetTitle>
//                   <CareSyncLogo />
//                 </SheetTitle>
//                 <SheetDescription>
//                   Navigate CareSync or access your secure portal.
//                 </SheetDescription>
//               </SheetHeader>

//               <div className="flex-1 overflow-y-auto px-3 py-3">
//                 <nav aria-label="Mobile navigation" className="space-y-1">
//                   {publicNavigation.map((item) => {
//                     const active = isActiveRoute(pathname, item.href);
//                     const Icon = item.icon;
//                     return (
//                       <Link
//                         key={item.href}
//                         href={item.href}
//                         onClick={() => setMobileOpen(false)}
//                         aria-current={active ? "page" : undefined}
//                         className={cn(
//                           "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
//                           active
//                             ? "bg-primary/10 text-primary"
//                             : "text-foreground hover:bg-muted",
//                         )}
//                       >
//                         <span
//                           className={cn(
//                             "flex size-8 shrink-0 items-center justify-center rounded-lg",
//                             active
//                               ? "bg-primary/15 text-primary"
//                               : "bg-muted text-muted-foreground",
//                           )}
//                         >
//                           <Icon className="size-4" />
//                         </span>
//                         <span className="min-w-0">
//                           <span className="block font-medium">
//                             {item.label}
//                           </span>
//                           <span className="block truncate text-xs text-muted-foreground">
//                             {item.description}
//                           </span>
//                         </span>
//                       </Link>
//                     );
//                   })}
//                 </nav>
//               </div>

//               <div className="space-y-3 border-t border-border/70 p-4">
//                 {role && profile ? (
//                   <>
//                     <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
//                       <Avatar>
//                         <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
//                           {getInitials(displayName) || "CS"}
//                         </AvatarFallback>
//                       </Avatar>
//                       <div className="min-w-0">
//                         <p className="truncate text-sm font-medium">
//                           {displayName}
//                         </p>
//                         <p className="truncate text-xs text-muted-foreground">
//                           {profile.defaultUser.email}
//                         </p>
//                       </div>
//                     </div>
//                     <Link
//                       href={profile.dashboardPath}
//                       onClick={() => setMobileOpen(false)}
//                       className={cn(
//                         buttonVariants({ size: "lg" }),
//                         "w-full justify-center",
//                       )}
//                     >
//                       <LayoutDashboard className="size-4" />
//                       Open {profile.workspace}
//                     </Link>
//                     <Link
//                       href="/profile"
//                       onClick={() => setMobileOpen(false)}
//                       className={cn(
//                         buttonVariants({ variant: "outline", size: "lg" }),
//                         "w-full justify-center",
//                       )}
//                     >
//                       <UserRound className="size-4" />
//                       My Profile
//                     </Link>
//                   </>
//                 ) : (
//                   <>
//                     <Link
//                       href="/login"
//                       onClick={() => setMobileOpen(false)}
//                       className={cn(
//                         buttonVariants({ variant: "outline", size: "lg" }),
//                         "w-full justify-center",
//                       )}
//                     >
//                       <LogIn className="size-4" />
//                       Log in
//                     </Link>
//                     <Link
//                       href="/register"
//                       onClick={() => setMobileOpen(false)}
//                       className={cn(
//                         buttonVariants({ size: "lg" }),
//                         "w-full justify-center",
//                       )}
//                     >
//                       Create an account
//                     </Link>
//                   </>
//                 )}
//                 <div className="flex items-center justify-between rounded-xl border border-border/70 px-3 py-2">
//                   <span className="text-xs font-medium text-muted-foreground">
//                     Appearance
//                   </span>
//                   <ThemeToggle />
//                 </div>
//               </div>
//             </SheetContent>
//           </Sheet>
//         </div>
//       </div>
//     </header>
//   );
// }

"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarCheck,
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ReceiptText,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";

import { CareSyncLogo } from "@/components/layout/CareSyncLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import {
  dashboardHomeForRole,
  publicNavigation,
  roleMeta,
} from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";
import { useSession, signOut } from "@/lib/auth-client";

interface NavbarProps {
  role?: UserRole | null;
  userName?: string;
}

interface ProfileMenuItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Dashboard roots are only active on an exact match, not on child routes. */
  exact?: boolean;
}

const roleBadgeLabels: Record<UserRole, string> = {
  admin: "Admin",
  doctor: "Doctor",
  patient: "Patient",
};

function isActiveRoute(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function normalizeRole(value: unknown): UserRole | null {
  if (typeof value !== "string") return null;
  const candidate = value.toLowerCase() as UserRole;
  return candidate in roleMeta ? candidate : null;
}

/**
 * Menu entries for the signed-in role. Every href points at a route that
 * already exists in the app; no new pages are introduced here.
 */
function getProfileMenuItems(role: UserRole | null): ProfileMenuItem[] {
  const items: ProfileMenuItem[] = [
    {
      label: "My Profile",
      href: "/profile",
      icon: UserRound,
    },
    {
      label: "Dashboard",
      href: dashboardHomeForRole(role),
      icon: LayoutDashboard,
      exact: true,
    },
  ];

  if (role === "patient") {
    items.push({
      label: "My Appointments",
      href: "/dashboard/patient/appointments",
      icon: CalendarDays,
    });
  }

  if (role === "doctor") {
    items.push({
      label: "Booking Requests",
      href: "/dashboard/doctor/bookings",
      icon: CalendarDays,
    });
  }

  if (role === "admin") {
    items.push(
      {
        label: "Doctors",
        href: "/dashboard/admin/doctors",
        icon: Stethoscope,
      },
      {
        label: "Verification",
        href: "/dashboard/admin/verification",
        icon: ShieldCheck,
      },
      {
        label: "Users",
        href: "/dashboard/admin/users",
        icon: Users,
      },
      {
        label: "Appointments",
        href: "/dashboard/admin/appointments",
        icon: CalendarCheck,
      },
      {
        label: "Transactions",
        href: "/dashboard/admin/transactions",
        icon: ReceiptText,
      },
    );
  }

  return items;
}

export function Navbar({ role = null, userName }: NavbarProps) {
  const { data: session, isPending } = useSession();

  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  // Get logged-in user from session
  const user = session?.user;
  const isLoggedIn = !!user;

  // Get user role
  const userRole = normalizeRole(user?.role) ?? role ?? null;

  // User information
  const displayName = user?.name || userName || "User";
  const displayImage = user?.image || undefined;
  const initials = getInitials(displayName) || "CS";
  const roleLabel = userRole ? roleBadgeLabels[userRole] : null;
  const profileMenuItems = getProfileMenuItems(userRole);

  // Logout function
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      await signOut();

      setMobileOpen(false);

      // Signing out lands on the public homepage with the logged-out Navbar.
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Sign out failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo — the tagline steps aside on small screens and in the
            lg–xl range so the nav links and profile trigger fit on one row. */}
        <CareSyncLogo
          className="shrink-0"
          taglineClassName={
            isLoggedIn ? "hidden sm:block lg:hidden xl:block" : undefined
          }
        />

        {/* Desktop Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-0.5 lg:flex"
        >
          {publicNavigation.map((item) => {
            const active = isActiveRoute(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />

          {isPending ? (
            <div
              aria-hidden="true"
              className="h-11 w-11 shrink-0 animate-pulse rounded-full bg-muted sm:w-36"
            />
          ) : isLoggedIn ? (
            /*
             * Keyed by pathname so the menu always starts closed after a
             * navigation, on top of Base UI closing it when an item is chosen.
             */
            <DropdownMenu key={pathname}>
              <DropdownMenuTrigger
                aria-label={`Open profile menu for ${displayName}`}
                className={cn(
                  "group flex h-11 min-w-0 cursor-pointer items-center gap-2 rounded-full border border-transparent p-1 text-foreground transition-colors outline-none select-none sm:gap-2.5 sm:pr-2.5",
                  "hover:bg-muted/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted/70",
                )}
              >
                <Avatar className="size-9 shrink-0 ring-2 ring-primary/15 ring-offset-2 ring-offset-background">
                  {displayImage && (
                    <AvatarImage src={displayImage} alt={displayName} />
                  )}
                  <AvatarFallback className="bg-brand-gradient text-xs font-semibold text-primary-foreground">
                    {initials}
                  </AvatarFallback>
                </Avatar>

                <span className="hidden min-w-0 max-w-28 truncate text-[13px] font-semibold tracking-wide text-foreground uppercase sm:inline-block lg:hidden xl:inline-block 2xl:max-w-44">
                  {displayName}
                </span>

                {roleLabel && (
                  <Badge
                    variant="secondary"
                    className="hidden h-5 shrink-0 bg-primary/10 px-2 text-[10px] font-semibold tracking-wide text-primary uppercase sm:inline-flex lg:hidden xl:inline-flex"
                  >
                    {roleLabel}
                  </Badge>
                )}

                <ChevronDown
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[popup-open]:rotate-180"
                />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                sideOffset={10}
                aria-label="Profile menu"
                className="w-64 max-w-[calc(100vw-1rem)] rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl shadow-foreground/10 ring-0 duration-200"
              >
                <DropdownMenuGroup className="space-y-0.5">
                  {profileMenuItems.map((item) => {
                    const Icon = item.icon;
                    const active = item.exact
                      ? pathname === item.href
                      : isActiveRoute(pathname, item.href);

                    return (
                      <DropdownMenuItem
                        key={item.href}
                        render={<Link href={item.href} />}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "cursor-pointer gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors [&_svg]:size-4",
                          active
                            ? "bg-primary/10 font-semibold text-primary focus:bg-primary/10 focus:text-primary [&_svg]:text-primary!"
                            : "text-foreground/85 hover:bg-muted focus:bg-muted focus:text-foreground [&_svg]:text-muted-foreground",
                        )}
                      >
                        <Icon aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuGroup>

                <DropdownMenuSeparator className="my-1.5 bg-border" />

                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => void handleLogout()}
                  disabled={isLoggingOut}
                  className="cursor-pointer gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors hover:bg-destructive/10 focus:bg-destructive/10 [&_svg]:size-4"
                >
                  <LogOut aria-hidden="true" />
                  {isLoggingOut ? "Signing out..." : "Sign Out"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              {/* Sign In */}
              <Link
                href="/sign-in"
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                })}
              >
                <LogIn className="size-4" />
                Sign In
              </Link>

              {/* Sign Up */}
              <Link href="/sign-up" className={buttonVariants({ size: "sm" })}>
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile Menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full lg:hidden"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>

            <SheetContent side="right" className="w-[88vw] max-w-sm p-0">
              <SheetHeader className="border-b border-border/70 p-4">
                <SheetTitle>
                  <CareSyncLogo />
                </SheetTitle>

                <SheetDescription>
                  Navigate CareSync or access your secure portal.
                </SheetDescription>
              </SheetHeader>

              {/* Mobile Navigation Links */}
              <div className="flex-1 overflow-y-auto px-3 py-3">
                <nav aria-label="Mobile navigation" className="space-y-1">
                  {publicNavigation.map((item) => {
                    const active = isActiveRoute(pathname, item.href);
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                          active
                            ? "bg-primary/10 text-primary"
                            : "text-foreground hover:bg-muted",
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-lg",
                            active
                              ? "bg-primary/15 text-primary"
                              : "bg-muted text-muted-foreground",
                          )}
                        >
                          <Icon className="size-4" />
                        </span>

                        <span className="min-w-0">
                          <span className="block font-medium">
                            {item.label}
                          </span>

                          <span className="block truncate text-xs text-muted-foreground">
                            {item.description}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Mobile Auth Section — signed-in users manage their account
                  from the profile dropdown in the Navbar. */}
              <div className="space-y-3 border-t border-border/70 p-4">
                {isPending ? (
                  <div className="h-12 animate-pulse rounded-xl bg-muted" />
                ) : !isLoggedIn ? (
                  <>
                    {/* Sign In */}
                    <Link
                      href="/sign-in"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({
                          variant: "outline",
                          size: "lg",
                        }),
                        "w-full justify-center",
                      )}
                    >
                      <LogIn className="size-4" />
                      Sign In
                    </Link>

                    {/* Sign Up */}
                    <Link
                      href="/sign-up"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({ size: "lg" }),
                        "w-full justify-center",
                      )}
                    >
                      <UserRound className="size-4" />
                      Sign Up
                    </Link>
                  </>
                ) : null}

                {/* Theme Toggle */}
                <div className="flex items-center justify-between rounded-xl border border-border/70 px-3 py-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Appearance
                  </span>

                  <ThemeToggle />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
