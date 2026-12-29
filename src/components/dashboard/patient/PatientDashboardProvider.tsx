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

export interface PatientSessionUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: "patient";
}

const PatientSessionContext = createContext<PatientSessionUser | null>(null);

/** Signed-in patient for the patient dashboard pages. */
export function usePatientSession(): PatientSessionUser {
  const user = useContext(PatientSessionContext);

  if (!user) {
    throw new Error(
      "usePatientSession must be used inside PatientDashboardProvider",
    );
  }

  return user;
}

function PatientAccessLoading({ message }: { message: string }) {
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

function PatientAccessDenied({ role }: { role?: UserRole }) {
  const meta = role ? roleMeta[role] : null;

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <span className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="size-6" />
          </span>
          <CardTitle>Patient access only</CardTitle>
          <CardDescription>
            {meta
              ? `This workspace is for patients. You are signed in as ${meta.label.toLowerCase()}.`
              : "This workspace is only available to patient accounts."}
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
 * Guards every `/dashboard/patient/*` page: only signed-in users with the
 * `patient` role get the page content, and that patient is shared with the
 * pages through context. The API independently verifies the same session.
 */
export default function PatientDashboardProvider({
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
      // Carry the page that was asked for so signing in returns here instead
      // of the homepage; the sign-in screen only honours a callback that
      // belongs to the signed-in role's own workspace.
      const callbackUrl = `${window.location.pathname}${window.location.search}`;

      router.replace(
        `/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`,
      );
    }
  }, [isPending, user, router]);

  if (isPending) {
    return <PatientAccessLoading message="Checking your session…" />;
  }

  if (!user) {
    return <PatientAccessLoading message="Redirecting to sign in…" />;
  }

  if (role !== "patient") {
    return <PatientAccessDenied role={role} />;
  }

  const patient: PatientSessionUser = {
    id: String(user.id),
    name: user.name || "Patient",
    email: user.email,
    image: user.image ?? null,
    role: "patient",
  };

  return (
    <PatientSessionContext.Provider value={patient}>
      {children}
    </PatientSessionContext.Provider>
  );
}
