"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { AccountMenu } from "@/components/layout/AccountMenu";

export function SiteNav({
  user,
}: {
  user?: { email?: string; name?: string; photoUrl?: string } | null;
}) {
  const pathname = usePathname();
  const pricingActive = pathname === "/pricing";

  return (
    <nav className="flex items-center gap-4 whitespace-nowrap sm:gap-5">
      <Link
        href="/pricing"
        className={`text-sm font-medium transition-colors ${
          pricingActive
            ? "text-stone-900 dark:text-stone-100"
            : "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
        }`}
      >
        Pricing
      </Link>
      {user ? (
        <AccountMenu
          email={user.email}
          name={user.name}
          photoUrl={user.photoUrl}
        />
      ) : (
        <Link
          href="/login"
          className="rounded-md border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
        >
          Sign in
        </Link>
      )}
      <ThemeToggle />
    </nav>
  );
}
