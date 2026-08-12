import crypto from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

function verifyPaddleSignature(
  body: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) return false;
  const ts = signature.match(/(?:^|;)ts=(\d+)/)?.[1];
  const h1 = signature.match(/(?:^|;)h1=([a-f0-9]+)/)?.[1];
  if (!ts || !h1) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${ts}:${body}`)
    .digest();
  let received: Buffer;
  try {
    received = Buffer.from(h1, "hex");
  } catch {
    return false;
  }
  return (
    received.length === expected.length &&
    crypto.timingSafeEqual(received, expected)
  );
}

interface PaddlePrice {
  id?: string;
  billing_cycle?: { interval?: string; frequency?: number } | null;
}

interface PaddleItem {
  price?: PaddlePrice;
  next_billed_at?: string | null;
  current_billing_period?: { starts_at?: string; ends_at?: string } | null;
}

interface PaddleBillingPeriod {
  starts_at?: string;
  ends_at?: string;
}

interface PaddleEvent {
  event_type?: string;
  data?: {
    status?: string;
    custom_data?: { profile_id?: string };
    items?: PaddleItem[];
    billing_period?: PaddleBillingPeriod | null;
    current_billing_period?: PaddleBillingPeriod | null;
  };
}

/**
 * End of the period the customer has already paid for: the next billing date
 * while the subscription is active, or the end of the current period once it
 * is cancelled. Access stays valid until that date.
 */
function subscriptionExpiresAt(data: NonNullable<PaddleEvent["data"]>): string | null {
  const item = data.items?.[0];
  return (
    item?.next_billed_at ??
    item?.current_billing_period?.ends_at ??
    data.current_billing_period?.ends_at ??
    null
  );
}

/**
 * Paddle Billing webhook. Handles:
 *  - transaction.completed: one-time payment → lifetime license, or the first
 *    payment of a subscription (recurring price) → access until the paid
 *    period ends.
 *  - subscription.activated / subscription.updated: renewal or change → keep
 *    Pro until the next billing date.
 *  - subscription.cancelled: keep Pro until the end of the current period.
 */
export async function POST(request: Request) {
  const secret = process.env.PADDLE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 }
    );
  }

  const body = await request.text();
  if (!verifyPaddleSignature(body, request.headers.get("paddle-signature"), secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: PaddleEvent;
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const data = event.data ?? {};
  const profileId = data.custom_data?.profile_id;
  if (!profileId) {
    return NextResponse.json({ success: true });
  }

  let proExpiresAt: string | null = null;

  switch (event.event_type) {
    case "transaction.completed": {
      if (data.status !== "completed") {
        return NextResponse.json({ success: true });
      }
      const price = data.items?.[0]?.price;
      if (price?.billing_cycle) {
        // First payment of a subscription — grant access until the period ends.
        proExpiresAt = data.billing_period?.ends_at ?? null;
      } else {
        // One-time payment — lifetime license.
        proExpiresAt = null;
      }
      break;
    }
    case "subscription.activated":
    case "subscription.updated":
    case "subscription.cancelled": {
      proExpiresAt = subscriptionExpiresAt(data);
      break;
    }
    default:
      // Acknowledge everything else; we only care about the events above.
      return NextResponse.json({ success: true });
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("profiles")
      .update({ is_pro: true, pro_expires_at: proExpiresAt })
      .eq("id", profileId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Server error" },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
