import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Dev-only payment sandbox endpoint.
 * Signs a real HMAC-SHA256 webhook for Django's DevelopmentPayments adapter
 * (`POST /api/v1/payments/webhooks/dev/`), exercising the exact production
 * webhook verification, idempotency, order locking, and Grant creation path.
 * Permanently disabled in production (returns 404).
 */
export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ code: "not_found", detail: "Not found." }, { status: 404 });
  }
  const secret = process.env.PAYMENTS_DEV_WEBHOOK_SECRET ?? "";
  if (process.env.PAYMENTS_ENABLE_DEV !== "true" || secret.length < 32) {
    return NextResponse.json(
      { code: "dev_payments_disabled", detail: "Configure PAYMENTS_ENABLE_DEV=true and PAYMENTS_DEV_WEBHOOK_SECRET." },
      { status: 503 },
    );
  }
  const backend = (
    process.env.TAROT_BACKEND_URL ??
    process.env.NEXT_PUBLIC_TAROT_BACKEND_URL ??
    "http://127.0.0.1:8000"
  ).replace(/\/+$/, "");

  let payload: {
    orderId?: string;
    reference?: string;
    priceMinor?: number;
    currency?: string;
    status?: string;
  };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ code: "invalid_json", detail: "Invalid JSON body." }, { status: 400 });
  }

  const orderId = String(payload.orderId ?? "");
  const reference = String(payload.reference ?? `dev-${orderId}`);
  const status = payload.status === "cancelled" ? "cancelled" : "paid";
  const priceMinor = Number(payload.priceMinor ?? 0);
  const currency = String(payload.currency ?? "USD");

  const eventBody = JSON.stringify({
    eventId: `dev-evt-${crypto.randomUUID()}`,
    orderId,
    reference,
    status,
    priceMinor,
    currency,
  });
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${eventBody}`)
    .digest("hex");

  const upstream = await fetch(`${backend}/api/v1/payments/webhooks/dev/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Tarot-Webhook-Timestamp": timestamp,
      "X-Tarot-Webhook-Signature": signature,
    },
    body: eventBody,
    cache: "no-store",
  });
  const text = await upstream.text();
  return new NextResponse(text, {
    status: upstream.status,
    headers: { "Content-Type": "application/json" },
  });
}
