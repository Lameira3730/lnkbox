"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import {
  BarChart3,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  PenLine,
} from "lucide-react";
import { signOut } from "@/app/auth/actions";

const LINKS = [
  { href: "/account", labelKey: "dashboard", icon: LayoutDashboard },
  { href: "/account/editor", labelKey: "editCv", icon: PenLine },
  { href: "/account/analytics", labelKey: "analytics", icon: BarChart3 },
] as const;

function initial(email?: string) {
  return email?.split("@")[0]?.charAt(0)?.toUpperCase() ?? "?";
}

interface AccountMenuProps {
  email?: string;
  name?: string;
  photoUrl?: string;
  isMobile?: boolean;
}

export function AccountMenu({
  email,
  name,
  photoUrl,
  isMobile = false,
}: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const t = useTranslations("Global.account");
  const pathname = usePathname();
  const locale = useLocale();

  // Close when clicking outside or pressing Escape.
  useEffect(() => {
    if (!open || isMobile) return;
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
  }, [open, isMobile]);

  // Close after navigation so the menu never stays open on another page.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Mobile version: render flat list without dropdown
  if (isMobile) {
    return (
      <div className="flex flex-col gap-2 pt-2 border-t border-stone-200 dark:border-stone-800">
        {(name || email) && (
          <div className="px-3 py-2">
            {name && (
              <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
                {name}
              </p>
            )}
            {email && (
              <p className="text-xs text-stone-500 dark:text-stone-400">{email}</p>
            )}
          </div>
        )}
        <div className="flex flex-col gap-1">
          {LINKS.map(({ href, labelKey, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2.5 rounded-sm px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-stone-100 font-medium text-stone-900 dark:bg-stone-800 dark:text-stone-100"
                    : "text-stone-600 hover:bg-stone-50 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {t(labelKey)}
              </Link>
            );
          })}
        </div>
        <div className="pt-2 border-t border-stone-200 dark:border-stone-800">
          <form action={signOut}>
            <input type="hidden" name="locale" value={locale} />
            <button
              type="submit"
              className="flex w-full items-center gap-2.5 rounded-sm px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              {t("signOut")}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Desktop version: dropdown menu
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("menuLabel")}
        className="flex h-9 max-w-52 items-center gap-2 rounded-md border border-stone-300 bg-white py-1 pl-1 pr-2 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="h-7 w-7 shrink-0 rounded-sm border border-stone-200 object-cover dark:border-stone-700"
          />
        ) : (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-stone-300 bg-stone-50 font-mono text-xs text-stone-600 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-300">
            {initial(email)}
          </span>
        )}
        {name && (
          <span className="hidden max-w-36 truncate text-sm font-medium text-stone-700 dark:text-stone-300 sm:block">
            {name}
          </span>
        )}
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
          className="absolute right-0 top-full z-[10000] mt-2 w-56 rounded-md border border-stone-100 bg-white shadow-lg dark:border-stone-800 dark:bg-stone-900"
        >
          {(name || email) && (
            <div className="border-b border-stone-200 px-3 py-2.5 dark:border-stone-800">
              {name && (
                <p className="truncate text-sm font-medium text-stone-900 dark:text-stone-100">
                  {name}
                </p>
              )}
              {email && (
                <p className="truncate text-xs text-stone-500 dark:text-stone-400">
                  {email}
                </p>
              )}
            </div>
          )}
          <div className="p-1.5">
            {LINKS.map(({ href, labelKey, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  role="menuitem"
                  className={`flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-sm transition-colors ${
                    active
                      ? "bg-stone-100 font-medium text-stone-900 dark:bg-stone-800 dark:text-stone-100"
                      : "text-stone-600 hover:bg-stone-50 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {t(labelKey)}
                </Link>
              );
            })}
          </div>
          <div className="border-t border-stone-200 p-1.5 dark:border-stone-800">
            <form action={signOut}>
              <input type="hidden" name="locale" value={locale} />
              <button
                type="submit"
                role="menuitem"
                className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
              >
                <LogOut className="h-4 w-4" aria-hidden />
                {t("signOut")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
