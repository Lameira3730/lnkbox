import { SiteHeader } from "@/components/layout/SiteHeader";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export async function NotFoundContent({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "NotFound" });

  return (
    <main className="min-h-screen bg-stone-100 dark:bg-stone-950">
      <SiteHeader />
      <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center p-4 text-center">
        <h1 className="font-serif text-6xl font-bold text-stone-900 dark:text-stone-100">{t("title")}</h1>
        <h2 className="mt-4 text-2xl font-semibold text-stone-700 dark:text-stone-300">{t("subtitle")}</h2>
        <p className="mt-2 text-stone-600 dark:text-stone-400">{t("description")}</p>
        <div className="mt-8">
          <Link href="/">
            <Button>{t("backHome")}</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
