import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { createClient } from "@/lib/supabase/server";
import { PricingCta } from "@/components/pro/PricingCta";
import type { ProPlan } from "@/app/pro/actions";

const FREE_FEATURES = [
  "Your public profile page with a boxed CV",
  "Single-page editor for all sections",
  "Custom accent color",
  "Dark / light mode",
];

const PRO_FEATURES = [
  "Everything in Free",
  "ATS-friendly PDF export of your CV",
  "Full analytics dashboard (views, devices, locations)",
];

function ProCard({
  tag,
  price,
  subtitle,
  plan,
  signedIn,
}: {
  tag: string;
  price: string;
  subtitle: string;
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
        {PRO_FEATURES.map((feature) => (
          <li key={feature}>· {feature}</li>
        ))}
      </ul>
      <PricingCta signedIn={signedIn} plan={plan} />
    </div>
  );
}

export default async function PricingPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const signedIn = Boolean(user);

  return (
    <main className="min-h-screen bg-stone-100 dark:bg-stone-950">
      <SiteHeader />

      <section className="border-b border-stone-200 dark:border-stone-800">
        <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-24">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
              Pricing
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-tight text-stone-900 dark:text-stone-100 sm:text-5xl">
              Free to publish. Pro when you need more.
            </h1>
            <p className="mt-4 text-lg text-stone-600 dark:text-stone-400">
              Every profile starts free. Upgrade to Pro for $4/month or pay
              once for lifetime access — no surprises.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-16 sm:py-20">
        <div className="grid gap-px overflow-hidden rounded-md border border-stone-200 bg-stone-200 dark:border-stone-800 dark:bg-stone-800 md:grid-cols-3">
          {/* Free */}
          <div className="flex flex-col gap-6 bg-white p-8 dark:bg-stone-900">
            <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
              Free
            </p>
            <div>
              <p className="font-serif text-5xl text-stone-900 dark:text-stone-100">
                $0
              </p>
              <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                Forever, for one profile.
              </p>
            </div>
            <ul className="flex flex-1 flex-col gap-2 text-sm text-stone-600 dark:text-stone-400">
              {FREE_FEATURES.map((feature) => (
                <li key={feature}>· {feature}</li>
              ))}
            </ul>
            <Link
              href={signedIn ? "/account" : "/login"}
              className="inline-flex items-center justify-center rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
            >
              {signedIn ? "Go to my account" : "Create my CV"}
            </Link>
          </div>

          {/* Pro — monthly */}
          <ProCard
            tag="Monthly"
            price="$4"
            subtitle="Billed monthly. Cancel anytime."
            plan="monthly"
            signedIn={signedIn}
          />

          {/* Pro — lifetime */}
          <ProCard
            tag="One-time"
            price="$7"
            subtitle="Lifetime license, paid once."
            plan="lifetime"
            signedIn={signedIn}
          />
        </div>
        <p className="mt-4 text-center font-mono text-xs text-stone-400 dark:text-stone-500">
          Payments are processed securely by Paddle.
        </p>
      </section>
    </main>
  );
}
