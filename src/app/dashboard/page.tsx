"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useSession } from "@/lib/auth-client";
import { dashboardHomeForRole } from "@/lib/navigation";

/**
 * `/dashboard` is the shared entry point (also used as the Google OAuth
 * callback), so it forwards every signed-in role to its own workspace.
 * Unknown/missing roles keep the admin console this route always used.
 */
export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const role = session?.user?.role;

  useEffect(() => {
    if (isPending) return;

    router.replace(dashboardHomeForRole(role));
  }, [isPending, role, router]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
      Redirecting to your dashboard…
    </div>
  );
}
