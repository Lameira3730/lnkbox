import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { createClient } from "@/lib/supabase/server";
import { PricingCta } from "@/components/pro/PricingCta";
import type { ProPlan } from "@/app/pro/actions";

function ProCard({
  tag,
  price,
  subtitle,
  features,
  plan,
  signedIn,
}: {
  tag: string;
  price: string;
  subtitle: string;
  features: string[];
  plan: ProPlan;
  signedIn: boolean;
}) {
  return (
    <div className="flex flex-col gap-6 bg-white p-8 dark:bg-stone-900">
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
          Pro
        </p>
        <span className="rounded-sm border border-stone-900 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-stone-900 dark:border-stone-600 dark:text-stone-300">
          {tag}
        </span>
      </div>
      <div>
        <p className="font-serif text-5xl text-stone-900 dark:text-stone-100">
          {price}
        </p>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          {subtitle}
        </p>
      </div>
      <ul className="flex flex-1 flex-col gap-2 text-sm text-stone-600 dark:text-stone-400">
        {features.map((feature) => (
          <li key={feature}>· {feature}</li>
        ))}
      </ul>
      <PricingCta signedIn={signedIn} plan={plan} />
    </div>
  );
}

export default async function PricingPage() {
  const t = await getTranslations("Pricing");
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const signedIn = Boolean(user);
  const freeFeatures = [
    t("features.publicProfile"),
    t("features.editor"),
    t("features.accentColor"),
    t("features.colorMode"),
  ];
  const proFeatures = [
    t("features.everythingFree"),
    t("features.pdfExport"),
    t("features.analytics"),
  ];

  return (
    <main className="min-h-screen bg-stone-100 dark:bg-stone-950">
      <SiteHeader />

      <section className="border-b border-stone-200 dark:border-stone-800">
        <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-24">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
              {t("eyebrow")}
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-tight text-stone-900 dark:text-stone-100 sm:text-5xl">
              {t("title")}
            </h1>
            <p className="mt-4 text-lg text-stone-600 dark:text-stone-400">
              {t("description")}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-16 sm:py-20">
        <div className="grid gap-px overflow-hidden rounded-md border border-stone-200 bg-stone-200 dark:border-stone-800 dark:bg-stone-800 md:grid-cols-3">
          {/* Free */}
          <div className="flex flex-col gap-6 bg-white p-8 dark:bg-stone-900">
            <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
              {t("free.name")}
            </p>
            <div>
              <p className="font-serif text-5xl text-stone-900 dark:text-stone-100">
                $0
              </p>
              <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                {t("free.subtitle")}
              </p>
            </div>
            <ul className="flex flex-1 flex-col gap-2 text-sm text-stone-600 dark:text-stone-400">
              {freeFeatures.map((feature) => (
                <li key={feature}>· {feature}</li>
              ))}
            </ul>
            <Link
              href={signedIn ? "/account" : "/login"}
              className="inline-flex items-center justify-center rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
            >
              {signedIn ? t("free.accountCta") : t("free.createCta")}
            </Link>
          </div>

          {/* Pro — monthly */}
          <ProCard
            tag={t("monthly.tag")}
            price="$4"
            subtitle={t("monthly.subtitle")}
            features={proFeatures}
            plan="monthly"
            signedIn={signedIn}
          />

          {/* Pro — lifetime */}
          <ProCard
            tag={t("lifetime.tag")}
            price="$7"
            subtitle={t("lifetime.subtitle")}
            features={proFeatures}
            plan="lifetime"
            signedIn={signedIn}
          />
        </div>
        <p className="mt-4 text-center font-mono text-xs text-stone-400 dark:text-stone-500">
          {t("paymentNote")}
        </p>
      </section>
    </main>
  );
}
