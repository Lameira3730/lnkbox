"use client";

import { useEffect, useState, useTransition } from "react";
import { createProCheckout, type ProPlan } from "@/app/pro/actions";
import { Button } from "@/components/ui/Button";

interface ProUpgradeModalProps {
  open: boolean;
  onClose: () => void;
}

const PLANS: { value: ProPlan; label: string; price: string }[] = [
  { value: "monthly", label: "Monthly", price: "$4/mo" },
  { value: "lifetime", label: "Lifetime", price: "$7" },
];

export function ProUpgradeModal({ open, onClose }: ProUpgradeModalProps) {
  const [plan, setPlan] = useState<ProPlan>("lifetime");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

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
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-stone-950/40 p-6"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="mt-16 w-full max-w-md rounded-md border border-stone-200 bg-white p-6 dark:border-stone-700 dark:bg-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
          LnkBox Pro
        </p>
        <h2 className="mt-1 font-serif text-2xl text-stone-900 dark:text-stone-100">
          Go Pro — from $4/month
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-2" role="radiogroup">
          {PLANS.map((option) => {
            const active = plan === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setPlan(option.value)}
                className={`flex flex-col items-start gap-0.5 rounded-md border px-3 py-2 text-left transition-colors ${
                  active
                    ? "border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900"
                    : "border-stone-300 bg-white text-stone-700 hover:border-stone-400 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600"
                }`}
              >
                <span className="text-sm font-medium">{option.label}</span>
                <span
                  className={`font-mono text-[11px] uppercase tracking-widest ${
                    active
                      ? "text-white/60 dark:text-stone-900/60"
                      : "text-stone-500 dark:text-stone-400"
                  }`}
                >
                  {option.price}
                </span>
              </button>
            );
          })}
        </div>
        <ul className="mt-4 flex flex-col gap-2 text-sm text-stone-600 dark:text-stone-400">
          <li>· ATS-friendly PDF export of your CV</li>
          <li>· Full analytics dashboard (views, devices, locations)</li>
        </ul>
        {error && (
          <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
        <div className="mt-6 flex items-center justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleCheckout} disabled={isPending}>
            {isPending
              ? "Opening…"
              : plan === "monthly"
                ? "Get Pro — $4/mo"
                : "Get Pro — $7"}
          </Button>
        </div>
      </div>
    </div>
  );
}
