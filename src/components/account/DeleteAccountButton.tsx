"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { deleteAccount } from "@/app/account/actions";
import { Button } from "@/components/ui/Button";

export function DeleteAccountButton({ locale }: { locale: string }) {
  const t = useTranslations("Account.deleteDialog");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteAccount(locale);
      if (result?.error) {
        setError(t("error"));
      }
      // On success the server action redirects to the homepage.
    });
  }

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        {t("trigger")}
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
        >
          <div className="w-full max-w-md border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
            <h3
              id="delete-account-title"
              className="font-serif text-lg text-stone-900 dark:text-stone-100"
            >
              {t("title")}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              {t("description")}
            </p>
            {error && (
              <p
                role="alert"
                className="mt-3 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400"
              >
                {error}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isPending}
              >
                {t("cancel")}
              </Button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isPending}
                className="inline-flex items-center justify-center rounded-md border border-transparent bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-red-700 dark:hover:bg-red-600"
              >
                {isPending ? t("deleting") : t("confirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
