import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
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
