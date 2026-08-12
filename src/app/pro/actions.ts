"use server";

import { createClient } from "@/lib/supabase/server";

export type ProPlan = "monthly" | "lifetime";

/**
 * Creates a Paddle checkout for the given plan and returns the hosted checkout
 * URL. The profile_id travels in custom_data so the webhook can activate the
 * account after payment.
 *
 * Both plans use the transactions endpoint: a recurring price (monthly) makes
 * Paddle create a subscription automatically when the customer pays, while a
 * one-time price (lifetime) settles as a single transaction.
 */
export async function createProCheckout(
  plan: ProPlan = "lifetime"
): Promise<{
  url?: string;
  transactionId?: string | null;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    return { error: "You must be signed in to upgrade." };
  }

  const apiKey = process.env.PADDLE_API_KEY;
  const priceId =
    plan === "monthly"
      ? process.env.PADDLE_MONTHLY_PRICE_ID
      : process.env.PADDLE_LIFETIME_PRICE_ID;
  if (!apiKey || !priceId) {
    return {
      error: "Payments are not configured yet. Please try again later.",
    };
  }

  const base =
    process.env.PADDLE_ENV === "sandbox"
      ? "https://sandbox-api.paddle.com"
      : "https://api.paddle.com";

  const payload: Record<string, unknown> = {
    items: [{ price_id: priceId, quantity: 1 }],
    custom_data: { profile_id: user.id },
  };
  if (user.email) {
    payload.customer = { email: user.email };
  }

  let response: Response;
  try {
    response = await fetch(`${base}/transactions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    return {
      error: "Could not reach the payment provider. Please try again.",
    };
  }

  const json = await response.json().catch(() => null);
  if (!response.ok) {
    const detail =
      (json as { error?: { detail?: string } } | null)?.error?.detail ??
      "The payment could not be created.";
    return { error: String(detail) };
  }

  const data = (json as
    | { data?: { checkout?: { url?: string }; id?: string } }
    | null)?.data;
  const url = data?.checkout?.url;
  if (!url) return { error: "Checkout URL is missing. Please try again." };

  return { url, transactionId: data?.id ?? null };
}
