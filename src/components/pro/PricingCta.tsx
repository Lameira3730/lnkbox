"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { createProCheckout, type ProPlan } from "@/app/pro/actions";
import { Button } from "@/components/ui/Button";

/**
 * CTA shown on the public /pricing page. Signed-in visitors start the Paddle
 * checkout directly; visitors without a session are sent to /login.
 */
export function PricingCta({
  signedIn,
  plan,
}: {
  signedIn: boolean;
  plan: ProPlan;
}) {
  const t = useTranslations("Pro");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const label = plan === "monthly" ? t("cta.monthly") : t("cta.lifetime");

  if (!signedIn) {
    return (
      <Link
        href="/login"
        className="inline-flex items-center justify-center rounded-md border border-transparent bg-stone-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
      >
        {label}
      </Link>
    );
  }

  function handleCheckout() {
    setError(null);
    startTransition(async () => {
      const result = await createProCheckout(plan);
      if (result?.error) {
        setError(result.error);
        return;
      }
      // Open the Paddle.js checkout overlay when available; fall back to the
      // payment link redirect (e.g. while Paddle isn't configured yet).
      if (result.transactionId && window.Paddle) {
        window.Paddle.Checkout.open({ transactionId: result.transactionId });
      } else if (result.url) {
        window.location.href = result.url;
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <Button onClick={handleCheckout} disabled={isPending}>
        {isPending ? t("opening") : label}
      </Button>
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
