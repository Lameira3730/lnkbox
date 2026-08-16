import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Link } from "@/i18n/navigation";

export default async function Home() {
  const t = await getTranslations("Landing");
  const features = ["onePage", "boxedContent", "yourColor"] as const;
  const steps = ["createAccount", "fillBoxes", "shareLink"] as const;
  return (
    <main className="min-h-screen bg-stone-100 dark:bg-stone-950">
      <SiteHeader />

      <section className="border-b border-stone-200 dark:border-stone-800">
        <div className="mx-auto grid w-full max-w-5xl items-center gap-12 px-6 py-20 sm:py-28 md:grid-cols-[1fr_0.85fr] md:gap-8">
          <div className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
              {t("hero.eyebrow")}
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.1] text-stone-900 dark:text-stone-100 sm:text-5xl md:text-6xl">
              {t("hero.title")}
            </h1>
            <p className="mt-5 max-w-xl text-lg text-stone-600 dark:text-stone-400">
              {t("hero.description")}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="rounded-md border border-stone-900 bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
              >
                {t("createCta")}
              </Link>
              <Link
                href="#how-it-works"
                className="rounded-md border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
              >
                {t("hero.howItWorksCta")}
              </Link>
            </div>
          </div>
          <div className="hidden sm:block">
            <Image
              src="/ComponentHomepage.svg"
              alt={t("hero.imageAlt")}
              width={521}
              height={300}
              priority
              className="w-full h-auto dark:invert"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-24">
        <div className="max-w-lg">
          <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
            {t("features.eyebrow")}
          </p>
          <h2 className="mt-3 font-serif text-3xl text-stone-900 dark:text-stone-100 sm:text-4xl">
            {t("features.title")}
          </h2>
        </div>
        <div className="mt-10 grid gap-4 sm:gap-px overflow-hidden rounded-md border border-stone-200 bg-stone-200 dark:border-stone-800 dark:bg-stone-800 sm:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={feature}
              className="flex flex-col gap-3 bg-white p-7 dark:bg-stone-900"
            >
              <span className="font-mono text-[11px] text-stone-400 dark:text-stone-500">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="font-serif text-xl text-stone-900 dark:text-stone-100">
                {t(`features.items.${feature}.title`)}
              </h3>
              <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                {t(`features.items.${feature}.description`)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="how-it-works"
        className="border-t border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900"
      >
        <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-24">
          <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
            {t("steps.eyebrow")}
          </p>
          <h2 className="mt-3 max-w-lg font-serif text-3xl text-stone-900 dark:text-stone-100 sm:text-4xl">
            {t("steps.title")}
          </h2>
          <div className="mt-10 grid gap-4 sm:gap-px overflow-hidden rounded-md border border-stone-200 bg-stone-200 dark:border-stone-800 dark:bg-stone-800 sm:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step} className="flex flex-col gap-3 bg-white p-7 dark:bg-stone-900">
                <span className="font-mono text-xs text-stone-400 dark:text-stone-500">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="font-serif text-xl text-stone-900 dark:text-stone-100">
                  {t(`steps.items.${step}.title`)}
                </h3>
                <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                  {t(`steps.items.${step}.description`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-900">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-start gap-6 px-6 py-20 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-3xl text-stone-900 dark:text-stone-100">
              {t("cta.title")}
            </h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
              {t("cta.description")}
            </p>
          </div>
          <Link
            href="/login"
            className="rounded-md border border-stone-900 bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
          >
            {t("createCta")}
          </Link>
        </div>
      </section>
    </main>
  );
}
