import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { API_URL } from "@/lib/api-client";
import { resolveAppOrigin } from "@/lib/app-origin";
import { auth } from "@/lib/auth";
import { stripe } from "@/lib/stripe";

/**
 * POST /api/payments/release
 *
 * Called by the Stripe cancel page. It verifies the Better Auth session and
 * forwards the release to the owner-scoped Express endpoint (which frees the
 * pending slot reservation and never touches a confirmed/paid booking), then
 * expires the abandoned Stripe Checkout Session server-side so a late payment
 * can no longer be made against the released slot.
 *
 * Body: `{ bookingId, sessionId? }`. A paid/processing Stripe Session is never
 * released or expired.
 */

interface ReleaseRequestBody {
  bookingId?: unknown;
  sessionId?: unknown;
}

interface ReleaseErrorDetails {
  booking?: unknown;
}

interface ExpressReleasePayload {
  success?: boolean;
  message?: string;
  data?: {
    released?: boolean;
    slotReleased?: boolean;
    stripeSessionId?: string | null;
    booking?: unknown;
  } & ReleaseErrorDetails;
}

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;
const STRIPE_SESSION_ID_PATTERN = /^cs_[A-Za-z0-9_]+$/;

async function fetchApiJwt(
  cookieHeader: string,
  origin: string,
): Promise<string | null> {
  try {
    const response = await fetch(`${origin}/api/auth/token`, {
      headers: cookieHeader ? { cookie: cookieHeader } : {},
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
    const origin = resolveAppOrigin(headersList, request.url);

    const userSession = await auth.api.getSession({ headers: headersList });

    if (!userSession?.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in first." },
        { status: 401 },
      );
    }

    if (String(userSession.user.role || "").toLowerCase() !== "patient") {
      return NextResponse.json(
        {
          success: false,
          message: "Only patient accounts can manage consultations.",
        },
        { status: 403 },
      );
    }

    let body: ReleaseRequestBody;

    try {
      body = (await request.json()) as ReleaseRequestBody;
    } catch {
      body = {};
    }

    const bookingId =
      typeof body.bookingId === "string" ? body.bookingId.trim() : "";
    const sessionId =
      typeof body.sessionId === "string" &&
      STRIPE_SESSION_ID_PATTERN.test(body.sessionId.trim())
        ? body.sessionId.trim()
        : "";

    if (!OBJECT_ID_PATTERN.test(bookingId)) {
      return NextResponse.json(
        { success: false, message: "A valid booking id is required" },
        { status: 400 },
      );
    }

    const token = await fetchApiJwt(headersList.get("cookie") ?? "", origin);

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Your session has expired. Please sign in again." },
        { status: 401 },
      );
    }

    // Pre-check: if Stripe already completed (or is still processing) this
    // payment, never release/expire the booking. Settlement will confirm it.
    if (sessionId) {
      try {
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        const paymentDone =
          session.status === "complete" ||
          session.payment_status === "paid" ||
          session.payment_status === "no_payment_required";

        if (paymentDone) {
          let booking: unknown;

          try {
            const verifyResponse = await fetch(`${API_URL}/api/payments/verify`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ sessionId }),
              cache: "no-store",
            });
            const verifyPayload = (await verifyResponse.json().catch(() => null)) as
              | { success?: boolean; data?: { booking?: unknown; appointmentStatus?: string } }
              | null;

            if (verifyPayload?.success) {
              booking = verifyPayload.data?.booking;
            }
          } catch (verifyError) {
            console.error(
              "Could not verify a completed payment during cancel:",
              verifyError,
            );
          }

          return NextResponse.json(
            {
              success: false,
              message:
                "This payment has already been completed or is being processed by Stripe, so the reservation was not released.",
              data: {
                released: false,
                slotReleased: false,
                ...(booking ? { booking } : {}),
              },
            },
            { status: 409 },
          );
        }
      } catch (error) {
        // Unknown/unreadable session id: let the owner-scoped backend decide
        // whether the booking itself is still releasable.
        console.warn(
          "Could not pre-check Stripe Checkout Session before release:",
          error instanceof Error ? error.message : error,
        );
      }
    }

    const releaseResponse = await fetch(`${API_URL}/api/payments/release`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ bookingId }),
      cache: "no-store",
    });

    const releasePayload = (await releaseResponse
      .json()
      .catch(() => null)) as ExpressReleasePayload | null;

    if (!releasePayload) {
      return NextResponse.json(
        {
          success: false,
          message: "We couldn't reach CareSync to release the reservation.",
        },
        { status: 502 },
      );
    }

    if (!releaseResponse.ok || !releasePayload.success) {
      return NextResponse.json(releasePayload, {
        status: releaseResponse.status,
      });
    }

    // Expire the abandoned Checkout Session so the released slot cannot be
    // paid for later. Only the session stored on this owner-scoped booking is
    // used, never a client-supplied session id.
    let sessionExpired = false;
    const storedSessionId =
      releasePayload.data?.released &&
      typeof releasePayload.data?.stripeSessionId === "string" &&
      STRIPE_SESSION_ID_PATTERN.test(releasePayload.data.stripeSessionId)
        ? releasePayload.data.stripeSessionId
        : "";

    if (storedSessionId) {
      try {
        const session = await stripe.checkout.sessions.retrieve(storedSessionId);

        if (session.status === "open") {
          await stripe.checkout.sessions.expire(storedSessionId);
          sessionExpired = true;
        }
      } catch (error) {
        console.warn(
          "Could not expire the abandoned Stripe Checkout Session:",
          error instanceof Error ? error.message : error,
        );
      }
    }

    return NextResponse.json(
      {
        ...releasePayload,
        data: { ...releasePayload.data, sessionExpired },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Release payment error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "We couldn't release the reservation. Please try again.",
      },
      { status: 500 },
    );
  }
}
