import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SiteHeader } from "@/components/layout/SiteHeader";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Legal.privacy" });

  return {
    title: t("metadata.title"),
    description: t("metadata.description"),
  };
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Legal.privacy" });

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
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              {t("sections.controller.title")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              {t("sections.controller.body")}
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              {t("sections.data.title")}
            </h2>
            <div className="mt-2 flex flex-col gap-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              <p>
                <span className="font-medium">{t("sections.data.accountLabel")}</span>{" "}
                {t("sections.data.accountBody")}
              </p>
              <p>
                <span className="font-medium">{t("sections.data.profileLabel")}</span>{" "}
                {t("sections.data.profileBody")}
              </p>
              <p>
                <span className="font-medium">{t("sections.data.visitsLabel")}</span>{" "}
                {t("sections.data.visitsBody")}
              </p>
              <p>
                <span className="font-medium">{t("sections.data.paymentLabel")}</span>{" "}
                {t("sections.data.paymentBody")}
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              {t("sections.purposes.title")}
            </h2>
            <div className="mt-2 flex flex-col gap-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              <p><span className="font-medium">{t("sections.purposes.serviceLabel")}</span>{" "}{t("sections.purposes.serviceBody")}</p>
              <p><span className="font-medium">{t("sections.purposes.securityLabel")}</span>{" "}{t("sections.purposes.securityBody")}</p>
              <p><span className="font-medium">{t("sections.purposes.communicationsLabel")}</span>{" "}{t("sections.purposes.communicationsBody")}</p>
              <p><span className="font-medium">{t("sections.purposes.legalLabel")}</span>{" "}{t("sections.purposes.legalBody")}</p>
              <p><span className="font-medium">{t("sections.purposes.consentLabel")}</span>{" "}{t("sections.purposes.consentBody")}</p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              {t("sections.thirdParties.title")}
            </h2>
            <div className="mt-2 flex flex-col gap-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              <p><span className="font-medium">{t("sections.thirdParties.supabaseLabel")}</span>{" "}{t("sections.thirdParties.supabaseBody")}</p>
              <p><span className="font-medium">{t("sections.thirdParties.vercelLabel")}</span>{" "}{t("sections.thirdParties.vercelBody")}</p>
              <p><span className="font-medium">{t("sections.thirdParties.resendLabel")}</span>{" "}{t("sections.thirdParties.resendBody")}</p>
              <p><span className="font-medium">{t("sections.thirdParties.paddleLabel")}</span>{" "}{t("sections.thirdParties.paddleBody")}</p>
              <p><span className="font-medium">{t("sections.thirdParties.ipwhoisLabel")}</span>{" "}{t("sections.thirdParties.ipwhoisBody")}</p>
              <p>{t("sections.thirdParties.processors")}</p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.retention.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.retention.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.rights.title")}</h2>
            <div className="mt-2 flex flex-col gap-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              <p>{t("sections.rights.body")}</p>
              <p>{t("sections.rights.complaint")}</p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.cookies.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.cookies.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.transfers.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.transfers.body")}</p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{t("sections.security.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{t("sections.security.body")}</p>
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
