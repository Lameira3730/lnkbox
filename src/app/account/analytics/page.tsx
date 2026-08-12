import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Card } from "@/components/ui/Card";
import { isProActive } from "@/lib/pro";
import { UpgradeBanner } from "@/components/pro/UpgradeBanner";

export const dynamic = "force-dynamic";

interface ViewRow {
  id: string;
  created_at: string;
  city: string | null;
  country: string | null;
  device_type: string | null;
}

export default async function AnalyticsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, accent_color, is_pro, pro_expires_at")
    .eq("id", user.id)
    .single();

  const profileId = profile?.id;
  const isPro = isProActive(profile);
  const accent = profile?.accent_color ?? "#3b82f6";

  const now = new Date();
  const monthStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    1
  ).toISOString();

  let monthTotal = 0;
  let recent: ViewRow[] = [];
  if (profileId) {
    const { count } = await supabase
      .from("views")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", profileId)
      .gte("created_at", monthStart);
    monthTotal = count ?? 0;

    const { data: rows } = await supabase
      .from("views")
      .select("id, created_at, city, country, device_type")
      .eq("profile_id", profileId)
      .order("created_at", { ascending: false })
      .limit(50);
    recent = (rows ?? []) as ViewRow[];
  }

  return (
    <main className="min-h-screen bg-stone-100 dark:bg-stone-950">
      <SiteHeader />
      <div className="mx-auto w-full max-w-5xl px-6 py-12">
        <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
          Analytics
        </p>
        <h1 className="mt-2 font-serif text-4xl text-stone-900 dark:text-stone-100">
          Views
        </h1>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
          Track how your public CV is being seen.
        </p>

        <div className="mt-8 flex flex-col gap-6">
          {!isPro && <UpgradeBanner />}

          <div className="grid gap-4 sm:grid-cols-3">
            <Card
              className="border-t-2 p-6"
              style={{ borderTopColor: accent }}
            >
              <p className="font-mono text-[11px] uppercase tracking-widest text-stone-500 dark:text-stone-400">
                This month
              </p>
              <p
                className="mt-2 font-serif text-4xl"
                style={{ color: accent }}
              >
                {monthTotal}
              </p>
            </Card>
          </div>

          <Card>
            <div className="border-b border-stone-200 px-6 py-4 dark:border-stone-800">
              <h2 className="font-serif text-lg text-stone-900 dark:text-stone-100">
                Recent views
              </h2>
            </div>
            {recent.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-stone-500 dark:text-stone-400">
                No views yet. Share your public CV to start tracking.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 text-[11px] uppercase tracking-widest text-stone-400 dark:border-stone-800 dark:text-stone-500">
                      <th className="px-6 py-3 font-medium">When</th>
                      <th className="px-6 py-3 font-medium">Location</th>
                      <th className="px-6 py-3 font-medium">Device</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                    {recent.map((view) => (
                      <tr key={view.id}>
                        <td className="whitespace-nowrap px-6 py-3 font-mono text-xs text-stone-600 dark:text-stone-400">
                          {new Date(view.created_at).toLocaleString("en-GB")}
                        </td>
                        <td className="px-6 py-3 text-stone-700 dark:text-stone-300">
                          {view.country
                            ? [view.country, view.city].filter(Boolean).join(" — ")
                            : "—"}
                        </td>
                        <td className="px-6 py-3 capitalize text-stone-700 dark:text-stone-300">
                          {view.device_type ?? "—"}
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
