"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Check, ChevronDown, Globe2, LoaderCircle } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const LANGUAGE_NAMES: Record<(typeof routing.locales)[number], string> = {
  pt: "Português",
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
};

export function LanguageSwitcher() {
  const t = useTranslations("Global");
  const locale = useLocale() as (typeof routing.locales)[number];
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [locale, pathname]);

  function changeLanguage(nextLocale: (typeof routing.locales)[number]) {
    if (nextLocale === locale) {
      setOpen(false);
      return;
    }

    const query = searchParams.toString();
    const destination = query ? `${pathname}?${query}` : pathname;
    setOpen(false);

    startTransition(() => {
      router.replace(destination, {
        locale: nextLocale,
        scroll: false,
      });
    });
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={isPending}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("language")}
        className="flex h-9 items-center gap-2 rounded-md border border-stone-300 bg-white px-2.5 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 disabled:cursor-wait disabled:opacity-60 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
      >
        {isPending ? (
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <Globe2 className="h-4 w-4" aria-hidden />
        )}
        <span className="hidden sm:inline">{LANGUAGE_NAMES[locale]}</span>
        <span className="uppercase sm:hidden">{locale}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t("language")}
          className="absolute right-0 top-full z-[10000] mt-2 w-48 rounded-md border border-stone-100 bg-white p-1.5 shadow-lg dark:border-stone-800 dark:bg-stone-900"
        >
          {routing.locales.map((availableLocale) => {
            const active = availableLocale === locale;
            return (
              <button
                key={availableLocale}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => changeLanguage(availableLocale)}
                className={`flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-sm transition-colors ${
                  active
                    ? "bg-stone-100 font-medium text-stone-900 dark:bg-stone-800 dark:text-stone-100"
                    : "text-stone-600 hover:bg-stone-50 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                }`}
              >
                <span className="flex-1">{LANGUAGE_NAMES[availableLocale]}</span>
                <span className="font-mono text-[10px] uppercase text-stone-400 dark:text-stone-500">
                  {availableLocale}
                </span>
                <Check
                  className={`h-4 w-4 ${active ? "opacity-100" : "opacity-0"}`}
                  aria-hidden
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
