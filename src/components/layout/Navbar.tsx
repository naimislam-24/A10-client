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
import { LayoutDashboard, LogIn, LogOut, Menu, UserRound } from "lucide-react";

import { CareSyncLogo } from "@/components/layout/CareSyncLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { publicNavigation, roleMeta } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";
import { useSession, signOut } from "@/lib/auth-client";

interface NavbarProps {
  role?: UserRole | null;
  userName?: string;
}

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
  const userRole = (user?.role as UserRole | undefined) ?? role;

  const profile = userRole ? roleMeta[userRole] : null;

  // User information
  const displayName = user?.name || userName || "User";
  const displayEmail = user?.email || "";

  // Logout function
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      await signOut();

      setMobileOpen(false);

      router.replace("/sign-in");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <CareSyncLogo />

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

          {/* Desktop Auth */}
          <div className="hidden items-center gap-2 lg:flex">
            {isPending ? (
              <div className="h-9 w-20 animate-pulse rounded-lg bg-muted" />
            ) : isLoggedIn ? (
              <>
                {/* Dashboard */}
                {profile && (
                  <>
                    <Badge
                      variant="secondary"
                      className="hidden xl:inline-flex"
                    >
                      {profile.label}
                    </Badge>

                    <Link
                      href={profile.dashboardPath}
                      className={buttonVariants({ size: "sm" })}
                    >
                      <LayoutDashboard className="size-4" />
                      Dashboard
                    </Link>
                  </>
                )}

                {/* Profile */}
                <Link
                  href="/profile"
                  aria-label="Open my profile"
                  className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Avatar size="sm">
                    <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                      {getInitials(displayName) || "CS"}
                    </AvatarFallback>
                  </Avatar>
                </Link>

                {/* Logout */}
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                >
                  <LogOut className="size-4" />
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </Button>
              </>
            ) : (
              <>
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

                {/* Register */}
                <Link
                  href="/register"
                  className={buttonVariants({ size: "sm" })}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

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

              {/* Mobile Auth Section */}
              <div className="space-y-3 border-t border-border/70 p-4">
                {isPending ? (
                  <div className="h-12 animate-pulse rounded-xl bg-muted" />
                ) : isLoggedIn ? (
                  <>
                    {/* User Information */}
                    <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
                      <Avatar>
                        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                          {getInitials(displayName) || "CS"}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {displayName}
                        </p>

                        <p className="truncate text-xs text-muted-foreground">
                          {displayEmail}
                        </p>
                      </div>
                    </div>

                    {/* Dashboard */}
                    {profile && (
                      <Link
                        href={profile.dashboardPath}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          buttonVariants({ size: "lg" }),
                          "w-full justify-center",
                        )}
                      >
                        <LayoutDashboard className="size-4" />
                        Open {profile.workspace}
                      </Link>
                    )}

                    {/* Profile */}
                    <Link
                      href="/profile"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({
                          variant: "outline",
                          size: "lg",
                        }),
                        "w-full justify-center",
                      )}
                    >
                      <UserRound className="size-4" />
                      My Profile
                    </Link>

                    {/* Logout */}
                    <Button
                      variant="destructive"
                      size="lg"
                      className="w-full"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                    >
                      <LogOut className="size-4" />
                      {isLoggingOut ? "Logging out..." : "Logout"}
                    </Button>
                  </>
                ) : (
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

                    {/* Register */}
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({ size: "lg" }),
                        "w-full justify-center",
                      )}
                    >
                      <UserRound className="size-4" />
                      Create an account
                    </Link>
                  </>
                )}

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
