"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ProUpgradeModal } from "@/components/pro/ProUpgradeModal";

/** Flat upgrade banner shown to Free users on the analytics page. */
export function UpgradeBanner() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex flex-col gap-4 rounded-md border border-stone-300 bg-white p-6 dark:border-stone-700 dark:bg-stone-900 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
            Upgrade to Pro
          </h2>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Get ATS-friendly PDF export and full analytics — from $4/month or
            $7 lifetime.
          </p>
        </div>
        <Button variant="outline" onClick={() => setOpen(true)}>
          Upgrade
        </Button>
      </div>
      <ProUpgradeModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
