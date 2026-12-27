import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { API_URL } from "@/lib/api-client";
import { resolveAppOrigin } from "@/lib/app-origin";
import { auth } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import type { CheckoutIntentData } from "@/types/payment";

/**
 * POST /api/checkout-session
 *
 * Starts a Stripe Checkout payment for a consultation slot:
 *
 *  1. verifies the Better Auth session (cookie-based, patient only),
 *  2. sends the slot id to the Express backend, which resolves the patient's
 *     own pending booking, validates the slot (exists, held by this booking or
 *     free to re-claim, not expired) and prices it from MongoDB — the client
 *     never sends an amount, doctor id or fee,
 *  3. creates (or safely reuses) the hosted Stripe Checkout Session with that
 *     server-side price in BDT — no currency conversion and no client price,
 *  4. stores the Session id on the backend payment record.
 *
 * Body: `{ slotId }` (preferred). `{ bookingId }` is accepted as a fallback for
 * an existing pending booking that has no slot id.
 *
 * Responds with `{ url, sessionId, bookingId, amount, currency }` so the
 * Pay Now button can redirect the browser to Stripe's hosted page, or
 * `{ error }` with a matching status code.
 */

interface CheckoutRequestBody {
  slotId?: unknown;
  bookingId?: unknown;
}

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;
// Stripe requires `expires_at` to be at least 30 minutes after creation; the
// extra buffer keeps it comfortably above that boundary. Expiring abandoned
// sessions releases the pending slot through the `checkout.session.expired`
// webhook instead of holding it for Stripe's 24-hour default.
const CHECKOUT_SESSION_TTL_SECONDS = 30 * 60 + 120;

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

function paymentIntentMetadata(intent: CheckoutIntentData): Record<string, string> {
  return {
    bookingId: intent.bookingId,
    appointmentId: intent.appointmentId,
    slotId: intent.slotId ?? "",
    transactionId: intent.transactionId,
    patientId: intent.patientId,
    doctorId: intent.doctorId,
  };
}

async function attachSessionToPayment(
  token: string,
  bookingId: string,
  sessionId: string,
): Promise<boolean> {
  // One retry covers a transient backend/network blip; the webhook metadata
  // still correlates the payment if both attempts fail.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const attachResponse = await fetch(`${API_URL}/api/payments/session`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bookingId, sessionId }),
        cache: "no-store",
      });

      if (attachResponse.ok) return true;

      console.error(
        "Could not store Stripe session id on the payment record:",
        attachResponse.status,
      );
    } catch (error) {
      console.error("Could not store Stripe session id:", error);
    }
  }

  return false;
}

/**
 * Called only when Stripe refused to create a Checkout Session: release the
 * pending slot reservation through the owner-scoped backend endpoint so the
 * booking does not block the slot while it cannot be paid.
 */
async function releaseFailedCheckout(
  token: string,
  bookingId: string,
): Promise<void> {
  try {
    await fetch(`${API_URL}/api/payments/release`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ bookingId }),
      cache: "no-store",
    });
  } catch (error) {
    console.error(
      "Could not release the reservation after Stripe session failure:",
      error,
    );
  }
}

export async function POST(request: Request) {
  try {
    const headersList = await headers();
    const origin = resolveAppOrigin(headersList, request.url);

    // 1) Better Auth session — only a signed-in patient may start a payment.
    const userSession = await auth.api.getSession({ headers: headersList });

    if (!userSession?.user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in first." },
        { status: 401 },
      );
    }

    if (String(userSession.user.role || "").toLowerCase() !== "patient") {
      return NextResponse.json(
        { error: "Only patient accounts can pay for consultations." },
        { status: 403 },
      );
    }

    let body: CheckoutRequestBody;

    try {
      body = (await request.json()) as CheckoutRequestBody;
    } catch {
      body = {};
    }

    const slotId =
      typeof body?.slotId === "string" ? body.slotId.trim() : "";
    const bookingId =
      typeof body?.bookingId === "string" ? body.bookingId.trim() : "";

    // Only the slot id is needed: the backend loads the pending booking, slot
    // and fee from MongoDB. Never accept client-supplied prices or doctor ids.
    let backendTarget: { slotId: string } | { bookingId: string } | null = null;

    if (OBJECT_ID_PATTERN.test(slotId)) {
      backendTarget = { slotId };
    } else if (OBJECT_ID_PATTERN.test(bookingId)) {
      backendTarget = { bookingId };
    }

    if (!backendTarget) {
      return NextResponse.json(
        { error: "A valid consultation slot id is required" },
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

    // 3) Backend validates slot/booking state and returns the DB price.
    const checkoutResponse = await fetch(`${API_URL}/api/payments/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(backendTarget),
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
        { status: checkoutResponse.ok ? 502 : checkoutResponse.status },
      );
    }

    const intent = checkoutPayload.data;

    if (
      intent.patientId.toLowerCase() !==
      String(userSession.user.id).toLowerCase()
    ) {
      return NextResponse.json(
        { error: "This booking does not belong to your account" },
        { status: 403 },
      );
    }

    const amount = Number(intent.amount);

    if (!(Number.isFinite(amount) && amount > 0)) {
      return NextResponse.json(
        { error: "This consultation has no valid fee configured" },
        { status: 409 },
      );
    }

    // CareSync consultations are priced in BDT only. Never convert the fee or
    // fall back to another currency when Stripe cannot charge BDT.
    const currency = String(intent.currency || "").trim().toLowerCase();

    if (currency !== "bdt") {
      return NextResponse.json(
        {
          error:
            "Only BDT consultation payments are supported. No currency conversion is performed.",
        },
        { status: 409 },
      );
    }

    const amountMinor = Math.round(amount * 100);

    if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
      return NextResponse.json(
        { error: "This consultation has no valid fee configured" },
        { status: 409 },
      );
    }

    // 4) Reuse the record's existing Checkout Session when it is still open
    //    with the same server-side price, so repeated clicks cannot create
    //    several payable sessions for one booking. A stale open session (e.g.
    //    after a fee change) is expired only after the new session is stored
    //    on the payment record, so its expiry event can never release the
    //    reservation backing the new session.
    let staleSessionToExpire: string | null = null;

    if (intent.stripeSessionId) {
      try {
        const existing = await stripe.checkout.sessions.retrieve(
          intent.stripeSessionId,
        );

        if (existing.status === "complete") {
          const existingPaid =
            existing.payment_status === "paid" ||
            existing.payment_status === "no_payment_required";

          if (existingPaid) {
            // This Checkout Session was already paid. Ask the backend to
            // verify/settle it (idempotent) and never create a second payable
            // session for the same booking.
            try {
              await fetch(`${API_URL}/api/payments/verify`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  sessionId: existing.id,
                  bookingId: intent.bookingId,
                }),
                cache: "no-store",
              });
            } catch (verifyError) {
              console.error(
                "Could not verify an already-paid Checkout Session:",
                verifyError,
              );
            }

            return NextResponse.json(
              {
                error:
                  "This booking has already been paid. Refresh to see the latest status.",
                code: "ALREADY_PAID",
              },
              { status: 409 },
            );
          }

          // Async payment methods report `complete` before the funds settle.
          return NextResponse.json(
            {
              error:
                "Your payment is still being processed by Stripe. Please check again in a moment.",
              code: "PAYMENT_PROCESSING",
            },
            { status: 409 },
          );
        }

        const sameCheckout =
          existing.status === "open" &&
          Boolean(existing.url) &&
          String(existing.currency || "").toLowerCase() === currency &&
          existing.amount_total === amountMinor &&
          existing.metadata?.bookingId === intent.bookingId &&
          existing.metadata?.patientId === intent.patientId;

        if (sameCheckout && existing.url) {
          return NextResponse.json({
            url: existing.url,
            sessionId: existing.id,
            bookingId: intent.bookingId,
            amount,
            currency: intent.currency,
          });
        }

        if (existing.status === "open") {
          staleSessionToExpire = existing.id;
        }
      } catch (error) {
        // Missing/expired session on Stripe: fall through and create a new one.
        console.warn(
          "Could not read previous Stripe Checkout Session:",
          error instanceof Error ? error.message : error,
        );
      }
    }

    const expiresAt =
      Math.floor(Date.now() / 1000) + CHECKOUT_SESSION_TTL_SECONDS;
    const metadata = {
      ...paymentIntentMetadata(intent),
      amount: String(amount),
      currency: intent.currency,
    };

    let checkoutSession: Awaited<
      ReturnType<typeof stripe.checkout.sessions.create>
    >;

    try {
      checkoutSession = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: userSession.user.email,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency,
              unit_amount: amountMinor,
              product_data: {
                name: `Consultation with ${intent.doctorName}`,
                description: `${intent.date} · ${intent.startTime}–${intent.endTime} · ${intent.mode}`,
              },
            },
          },
        ],
        metadata,
        payment_intent_data: {
          metadata: paymentIntentMetadata(intent),
        },
        client_reference_id: intent.patientId,
        expires_at: expiresAt,
        success_url: `${origin}/dashboard/patient/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/dashboard/patient/cancel?bookingId=${encodeURIComponent(intent.bookingId)}&doctorId=${encodeURIComponent(intent.doctorId)}&session_id={CHECKOUT_SESSION_ID}`,
      });
    } catch (creationError) {
      // No Stripe session exists, so the pending booking cannot be paid:
      // release the slot hold instead of blocking it.
      await releaseFailedCheckout(token, intent.bookingId);
      throw creationError;
    }

    // 5) Remember the Session id on the payment record so the webhook, the
    //    success page and the cancel page can all correlate to it. Failures
    //    are non-fatal for the response but logged: Stripe metadata still
    //    carries the ids and the webhook can find the record by metadata.
    const sessionAttached = await attachSessionToPayment(
      token,
      intent.bookingId,
      checkoutSession.id,
    );

    // Expire the superseded open session only now that the payment record
    // points at the new one; its `checkout.session.expired` event is then
    // recognised as stale and never releases today's reservation.
    if (staleSessionToExpire && sessionAttached) {
      await stripe.checkout.sessions
        .expire(staleSessionToExpire)
        .catch((error) => {
          console.warn(
            "Could not expire stale Stripe Checkout Session:",
            error instanceof Error ? error.message : error,
          );
        });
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
      amount,
      currency: intent.currency,
      sessionAttached,
    });
  } catch (error) {
    console.error("Stripe Checkout Error:", error);

    const message =
      error instanceof Error ? error.message : "Something went wrong";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
