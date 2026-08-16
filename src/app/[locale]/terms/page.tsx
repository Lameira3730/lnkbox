import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SiteHeader } from "@/components/layout/SiteHeader";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Legal.terms" });

  return {
    title: t("metadata.title"),
    description: t("metadata.description"),
  };
}

export default async function TermsPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Legal.terms" });

  return (
    <main className="min-h-screen bg-stone-100 dark:bg-stone-950">
      <SiteHeader />
      <div className="mx-auto w-full max-w-5xl px-6 py-12">
        <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
          {t("label")}
        </p>
        <h1 className="mt-2 font-serif text-4xl text-stone-900 dark:text-stone-100">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
          {t("lastReviewed")}
        </p>

        <div className="mt-8 flex flex-col gap-8">
          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.acceptance.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.acceptance.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.service.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.service.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.account.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.account.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.content.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.content.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.payments.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.payments.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.prohibited.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.prohibited.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.intellectualProperty.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.intellectualProperty.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.liability.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.liability.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.cancellation.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.cancellation.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.changes.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.changes.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.law.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.law.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.contact.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.contact.body")}</p>
          </section>
        </div>
      </div>
    </main>
  );
}
