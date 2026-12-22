"use client";

import { createContext, useContext, useEffect } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";

import { useSession } from "@/lib/auth-client";
import { dashboardHomeForRole, roleMeta } from "@/lib/navigation";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

export interface AdminSessionUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: "admin";
}

const AdminSessionContext = createContext<AdminSessionUser | null>(null);

/** Signed-in administrator for the admin dashboard pages. */
export function useAdminSession(): AdminSessionUser {
  const user = useContext(AdminSessionContext);

  if (!user) {
    throw new Error("useAdminSession must be used inside AdminDashboardProvider");
  }

  return user;
}

function AdminAccessLoading({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-muted-foreground"
    >
      <Loader2 className="size-6 animate-spin text-primary" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

function AdminAccessDenied({ role }: { role?: UserRole }) {
  const meta = role ? roleMeta[role] : null;

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <span className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="size-6" />
          </span>
          <CardTitle>Administrator access only</CardTitle>
          <CardDescription>
            {meta
              ? `This workspace is for administrators. You are signed in as ${meta.label.toLowerCase()}.`
              : "This workspace is only available to administrator accounts."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Link
            href={dashboardHomeForRole(role)}
            className={cn(buttonVariants({ size: "lg" }), "justify-center")}
          >
            {meta ? `Go to ${meta.workspace}` : "Go to dashboard"}
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Guards every `/dashboard/admin/*` page: only signed-in users with the
 * `admin` role see the content, and that admin is shared through context.
 * The API independently re-verifies the same session on each request, so the
 * client-side check is a convenience, never the security boundary.
 */
export default function AdminDashboardProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const user = session?.user;
  const role = user?.role as UserRole | undefined;

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/sign-in");
    }
  }, [isPending, user, router]);

  if (isPending) {
    return <AdminAccessLoading message="Checking your session…" />;
  }

  if (!user) {
    return <AdminAccessLoading message="Redirecting to sign in…" />;
  }

  if (role !== "admin") {
    return <AdminAccessDenied role={role} />;
  }

  const admin: AdminSessionUser = {
    id: String(user.id),
    name: user.name || "Administrator",
    email: user.email,
    image: user.image ?? null,
    role: "admin",
  };

  return (
    <AdminSessionContext.Provider value={admin}>
      {children}
    </AdminSessionContext.Provider>
  );
}
