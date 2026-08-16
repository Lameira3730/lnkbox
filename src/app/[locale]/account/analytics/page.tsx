import { getFormatter, getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Card } from "@/components/ui/Card";
import { isProActive } from "@/lib/pro";
import { UpgradeBanner } from "@/components/pro/UpgradeBanner";
import { CompanyLinkGenerator } from "@/components/analytics/CompanyLinkGenerator";
import { redirect } from "@/i18n/navigation";

export const dynamic = "force-dynamic";

interface ViewRow {
  id: string;
  created_at: string;
  city: string | null;
  country: string | null;
  device_type: string | null;
  ref_company: string | null;
  duration_seconds: number;
}

export default async function AnalyticsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [t, format] = await Promise.all([
    getTranslations("Analytics"),
    getFormatter(),
  ]);
  const supabase = await createClient();

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return minutes > 0
      ? t("durationMinutes", { minutes, seconds: remainingSeconds })
      : t("durationSeconds", { seconds: remainingSeconds });
  };
  const formatViewDuration = (seconds: number) =>
    seconds < 10 ? t("underTen") : formatDuration(seconds);
  const formatDevice = (device: string | null) => {
    if (!device) return "—";
    if (device === "mobile" || device === "desktop" || device === "tablet") {
      return t(`devices.${device}`);
    }
    return device;
  };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return redirect({ href: "/login", locale });

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, accent_color, is_pro, pro_expires_at")
    .eq("id", user.id)
    .single();

  const profileId = profile?.id;
  const username = profile?.username ?? "";
  const isPro = isProActive(profile);
  const accent = profile?.accent_color ?? "#3b82f6";

  const now = new Date();
  const monthStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    1
  ).toISOString();

  const monthViews: ViewRow[] = [];
  if (profileId) {
    const pageSize = 1000;
    for (let from = 0; ; from += pageSize) {
      const { data: rows } = await supabase
        .from("views")
        .select(
          "id, created_at, city, country, device_type, ref_company, duration_seconds"
        )
        .eq("profile_id", profileId)
        .gte("created_at", monthStart)
        .order("created_at", { ascending: false })
        .range(from, from + pageSize - 1);
      const page = (rows ?? []) as ViewRow[];
      monthViews.push(...page);
      if (page.length < pageSize) break;
    }
  }

  const engagedViews = monthViews.filter((view) => view.duration_seconds > 5);
  const averageDuration = engagedViews.length
    ? Math.round(
        engagedViews.reduce((total, view) => total + view.duration_seconds, 0) /
          engagedViews.length
      )
    : 0;
  const companyGroups = Array.from(
    monthViews.reduce((groups, view) => {
      const company = view.ref_company || t("general");
      const current = groups.get(company) ?? { views: 0, duration: 0 };
      current.views += 1;
      current.duration += view.duration_seconds;
      groups.set(company, current);
      return groups;
    }, new Map<string, { views: number; duration: number }>())
  ).sort(([, a], [, b]) => b.views - a.views);

  return (
    <main className="min-h-screen bg-stone-100 dark:bg-stone-950">
      <SiteHeader />
      <div className="mx-auto w-full max-w-5xl px-6 py-12">
        <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
          {t("eyebrow")}
        </p>
        <h1 className="mt-2 font-serif text-4xl text-stone-900 dark:text-stone-100">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
          {t("description")}
        </p>

        <div className="mt-8 flex flex-col gap-6">
          {!isPro && <UpgradeBanner />}

          <div className="grid gap-4 sm:grid-cols-2">
            <Card
              className="p-5"
            >
              <p className="font-mono text-[11px] uppercase tracking-widest text-stone-500 dark:text-stone-400">
                {t("summary.viewsThisMonth")}
              </p>
              <p
                className="mt-2 font-serif text-4xl text-stone-900 dark:text-stone-100"
              >
                {monthViews.length}
              </p>
            </Card>
            <Card
              className="p-5"
            >
              <p className="font-mono text-[11px] uppercase tracking-widest text-stone-500 dark:text-stone-400">
                {t("summary.averageDuration")}
              </p>
              <p
                className="mt-2 font-serif text-4xl text-stone-900 dark:text-stone-100"
              >
                {formatDuration(averageDuration)}
              </p>
            </Card>
          </div>

          {username && (
            <CompanyLinkGenerator
              username={username}
              accent={accent}
              locale={locale}
            />
          )}

          <Card>
            <div className="border-b border-stone-200 px-6 py-4 dark:border-stone-800">
              <h2 className="font-serif text-lg text-stone-900 dark:text-stone-100">
                {t("sources.title")}
              </h2>
            </div>
            {companyGroups.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-stone-500 dark:text-stone-400">
                {t("empty")}
              </p>
            ) : (
              <div className="grid gap-px bg-stone-200 sm:grid-cols-2 dark:bg-stone-800">
                {companyGroups.map(([company, totals]) => (
                  <div key={company} className="bg-white px-6 py-4 dark:bg-stone-900">
                    <p className="font-medium text-stone-900 dark:text-stone-100">
                      {company}
                    </p>
                    <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
                      {t("viewCount", { count: totals.views })} · {" "}
                      {t("avg", {
                        duration: formatDuration(
                          Math.round(totals.duration / totals.views)
                        ),
                      })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <div className="border-b border-stone-200 px-6 py-4 dark:border-stone-800">
              <h2 className="font-serif text-lg text-stone-900 dark:text-stone-100">
                {t("views.title")}
              </h2>
            </div>
            {monthViews.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-stone-500 dark:text-stone-400">
                {t("empty")}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 text-[11px] uppercase tracking-widest text-stone-400 dark:border-stone-800 dark:text-stone-500">
                      <th className="px-6 py-3 font-medium">{t("table.company")}</th>
                      <th className="px-6 py-3 font-medium">{t("table.when")}</th>
                      <th className="px-6 py-3 font-medium">{t("table.locationDevice")}</th>
                      <th className="px-6 py-3 font-medium">{t("table.duration")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                    {monthViews.map((view) => (
                      <tr key={view.id}>
                        <td className="px-6 py-3 font-medium text-stone-700 dark:text-stone-300">
                          {view.ref_company || t("general")}
                        </td>
                        <td className="whitespace-nowrap px-6 py-3 font-mono text-xs text-stone-600 dark:text-stone-400">
                          {format.dateTime(new Date(view.created_at), {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </td>
                        <td className="px-6 py-3 text-stone-700 dark:text-stone-300">
                          {[view.city, view.country].filter(Boolean).join(", ") || "—"}
                          <span className="text-stone-400 dark:text-stone-500"> · </span>
                          <span>{formatDevice(view.device_type)}</span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-3 font-mono text-xs text-stone-600 dark:text-stone-400">
                          {formatViewDuration(view.duration_seconds)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>
    </main>
  );
}
