import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { API_URL } from "@/lib/api-client";
import { auth } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import type { CheckoutIntentData } from "@/types/payment";

/**
 * POST /api/checkout_sessions
 *
 * Starts a Stripe Checkout payment for a consultation booking:
 *
 *  1. verifies the Better Auth session (cookie-based, patient only),
 *  2. asks the Express backend to validate the booking + slot and to price it
 *     from MongoDB — the client never sends an amount and the price shown to
 *     Stripe always comes from the database,
 *  3. creates the hosted Stripe Checkout Session with that server-side price
 *     (charged in the booking's own currency, e.g. BDT — no conversion), and
 *  4. stores the Session id on the backend payment record.
 *
 * Responds with `{ url }` so the Pay Now button can redirect the browser to
 * Stripe's hosted page, or `{ error }` with a matching status code.
 */

interface CheckoutRequestBody {
  bookingId?: unknown;
}

/**
 * Exchanges the incoming Better Auth session cookie for the JWT the CareSync
 * Express API expects. The identity always comes from the session, never from
 * a request body.
 */
async function fetchApiJwt(
  cookieHeader: string,
  origin: string,
): Promise<string | null> {
  try {
    const response = await fetch(`${origin}/api/auth/token`, {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    });

    if (!response.ok) return null;

    const data = (await response.json()) as { token?: string };

    return data.token ?? null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const headersList = await headers();
    const origin = headersList.get("origin");

    if (!origin) {
      return NextResponse.json(
        { error: "Origin header is missing" },
        { status: 400 },
      );
    }

    // 1) Better Auth session — only a signed-in patient may start a payment.
    const userSession = await auth.api.getSession({ headers: headersList });

    if (!userSession?.user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in first." },
        { status: 401 },
      );
    }

    let body: CheckoutRequestBody;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "A booking id is required" },
        { status: 400 },
      );
    }

    const bookingId =
      typeof body.bookingId === "string" ? body.bookingId.trim() : "";

    if (!/^[a-fA-F0-9]{24}$/.test(bookingId)) {
      return NextResponse.json(
        { error: "Invalid booking id" },
        { status: 400 },
      );
    }

    // 2) JWT for the Express API (issued for this session's cookie).
    const token = await fetchApiJwt(headersList.get("cookie") ?? "", origin);

    if (!token) {
      return NextResponse.json(
        { error: "Your session has expired. Please sign in again." },
        { status: 401 },
      );
    }

    // 3) Backend validates the booking/slot and returns the DB price.
    const checkoutResponse = await fetch(`${API_URL}/api/payments/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ bookingId }),
      cache: "no-store",
    });

    const checkoutPayload = (await checkoutResponse.json().catch(() => null)) as
      | { success?: boolean; message?: string; data?: CheckoutIntentData }
      | null;

    if (
      !checkoutResponse.ok ||
      !checkoutPayload?.success ||
      !checkoutPayload.data
    ) {
      return NextResponse.json(
        {
          error:
            checkoutPayload?.message ||
            "Could not start checkout for this booking",
        },
        { status: checkoutResponse.ok ? 500 : checkoutResponse.status },
      );
    }

    const intent = checkoutPayload.data;

    if (!(Number.isFinite(intent.amount) && intent.amount > 0)) {
      return NextResponse.json(
        { error: "This consultation has no valid fee configured" },
        { status: 409 },
      );
    }

    // 4) Create the Checkout Session with the server-side price. BDT is a
    //    supported two-decimal Stripe currency, so the fee is charged as-is.
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: userSession.user.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: intent.currency.toLowerCase(),
            unit_amount: Math.round(intent.amount * 100),
            product_data: {
              name: `Consultation with ${intent.doctorName}`,
              description: `${intent.date} · ${intent.startTime}–${intent.endTime} · ${intent.mode}`,
            },
          },
        },
      ],
      metadata: {
        bookingId: intent.bookingId,
        appointmentId: intent.appointmentId,
        slotId: intent.slotId ?? "",
        transactionId: intent.transactionId,
        patientId: intent.patientId,
        doctorId: intent.doctorId,
        amount: String(intent.amount),
        currency: intent.currency,
      },
      client_reference_id: intent.patientId,
      success_url: `${origin}/dashboard/patient/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard/patient/cancel?bookingId=${encodeURIComponent(intent.bookingId)}&doctorId=${encodeURIComponent(intent.doctorId)}`,
    });

    // 5) Remember the Session id on the payment record so the webhook, the
    //    success page and the cancel page can all correlate to it. Failures
    //    are non-fatal: Stripe metadata still carries the ids.
    try {
      await fetch(`${API_URL}/api/payments/session`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookingId: intent.bookingId,
          sessionId: checkoutSession.id,
        }),
        cache: "no-store",
      });
    } catch (error) {
      console.error("Could not store Stripe session id:", error);
    }

    if (!checkoutSession.url) {
      return NextResponse.json(
        { error: "Stripe did not return a checkout URL" },
        { status: 502 },
      );
    }

    return NextResponse.json({
      url: checkoutSession.url,
      sessionId: checkoutSession.id,
      bookingId: intent.bookingId,
      amount: intent.amount,
      currency: intent.currency,
    });
  } catch (error) {
    console.error("Stripe Checkout Error:", error);

    const message =
      error instanceof Error ? error.message : "Something went wrong";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
