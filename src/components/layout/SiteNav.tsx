"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { AccountMenu } from "@/components/layout/AccountMenu";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { Menu, X } from "lucide-react";

export function SiteNav({
  user,
}: {
  user?: { email?: string; name?: string; photoUrl?: string } | null;
}) {
  const t = useTranslations("Global.nav");
  const pathname = usePathname();
  const pricingActive = pathname === "/pricing";
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close mobile menu when window resizes to desktop breakpoint
  useEffect(() => {
    setContainer(document.body);
    const handleResize = () => {
      if (window.innerWidth >= 640) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const openMobileMenu = () => {
    setIsMobileMenuOpen(true);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Mobile Menu Panel - rendered via Portal to escape header z-index stacking context
  // Always render but control visibility with classes for smooth transitions
  const mobileMenuPanel = (
    <>
      {/* Overlay to close menu on click outside */}
      <div
        className={`fixed inset-0 z-[19999] bg-black/50 transition-opacity duration-300 ${
          isMobileMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={closeMobileMenu}
        aria-hidden="true"
      />
      {/* Menu Panel - Right side */}
      <div
        ref={panelRef}
        id="mobile-menu"
        className={`fixed inset-y-0 right-0 z-[20000] w-3/4 max-w-xs bg-white dark:bg-stone-950 shadow-xl transition-transform duration-300 ease-out ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isMobileMenuOpen}
      >
        <div className="flex flex-col gap-4 p-6 mt-16">
          <Link
            href="/pricing"
            className={`text-base font-medium transition-colors px-3 py-3 rounded-md ${
              pricingActive
                ? "bg-stone-100 text-stone-900 dark:bg-stone-800 dark:text-stone-100"
                : "text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-100 dark:hover:bg-stone-800"
            }`}
            onClick={closeMobileMenu}
          >
            {t("pricing")}
          </Link>
          {user ? (
            <AccountMenu
              email={user.email}
              name={user.name}
              photoUrl={user.photoUrl}
              isMobile={true}
            />
          ) : (
            <Link
              href="/login"
              className="rounded-md border border-stone-300 bg-white px-3 py-3 text-base font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
              onClick={closeMobileMenu}
            >
              {t("signIn")}
            </Link>
          )}
          <div className="flex items-center gap-4 pt-4 border-t border-stone-200 dark:border-stone-800">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      <nav className="relative flex items-center gap-4 whitespace-nowrap sm:gap-5">
        {/* Desktop Navigation */}
        <div className="hidden sm:flex items-center gap-4 sm:gap-5">
          <Link
            href="/pricing"
            className={`text-sm font-medium transition-colors ${
              pricingActive
                ? "text-stone-900 dark:text-stone-100"
                : "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
            }`}
          >
            {t("pricing")}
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
              {t("signIn")}
            </Link>
          )}
          <LanguageSwitcher />
          <ThemeToggle />
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="sm:hidden inline-flex h-10 w-10 items-center justify-center rounded-md text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-100 dark:hover:bg-stone-800"
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMobileMenuOpen ? t("closeMenu") : t("openMenu")}
          onClick={() => (isMobileMenuOpen ? closeMobileMenu() : openMobileMenu())}
        >
          {isMobileMenuOpen ? (
            <X className="h-6 w-6 transition-transform duration-300" aria-hidden="true" />
          ) : (
            <Menu className="h-6 w-6 transition-transform duration-300" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Render Mobile Menu Panel in a Portal to escape header stacking context */}
      {container && mobileMenuPanel && createPortal(mobileMenuPanel, container)}
    </>
  );
}
