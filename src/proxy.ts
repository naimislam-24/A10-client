import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    // Keep the page the visitor asked for so signing in returns them there
    // instead of dropping them on the homepage (the sign-in screen only
    // honours a callback that belongs to the signed-in role's own workspace).
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set(
      "callbackUrl",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    );

    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/profile",
    "/dashboard/patient",
    "/doctors/:path",
    "/dashboard/patient/appointments",
    "/dashboard/patient/payments",
    "/ai-assistant",
    "/dashboard/patient/payment-history",

    "//dashboard/doctor",
    "/dashboard/doctor/bookings",
    "/dashboard/doctor/analytics",
    "/dashboard/doctor/schedule",
    "/dashboard/doctor/patients",

    "/dashboard/admin",
    "/dashboard/admin/doctors",
    "/dashboard/admin/verification",
    "/dashboard/admin/users",
    "/dashboard/admin/appointments",
    "/dashboard/admin/transactions",
    "/dashboard/admin/analytics",
  ], // Specify the routes the middleware applies to
};
