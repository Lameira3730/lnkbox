import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PrintProtection } from "@/components/PrintProtection";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Global" });

  return (
    <NextIntlClientProvider>
      <PrintProtection />
      {children}
      <footer className="border-t border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
          <span className="font-mono text-xs text-stone-400 dark:text-stone-500">
            © 2026 LnkBox
          </span>
          <nav className="flex items-center gap-5">
            <Link
              href="/terms"
              className="font-mono text-xs text-stone-400 transition-colors hover:text-stone-600 dark:text-stone-500 dark:hover:text-stone-300"
            >
              {t("footer.terms")}
            </Link>
            <Link
              href="/privacy"
              className="font-mono text-xs text-stone-400 transition-colors hover:text-stone-600 dark:text-stone-500 dark:hover:text-stone-300"
            >
              {t("footer.privacy")}
            </Link>
          </nav>
        </div>
      </footer>
    </NextIntlClientProvider>
  );
}
