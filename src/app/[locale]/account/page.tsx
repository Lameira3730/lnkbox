import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Card } from "@/components/ui/Card";
import { DeleteAccountButton } from "@/components/account/DeleteAccountButton";
import { signOut } from "@/app/auth/actions";
import { mergeCvData } from "@/types/database";
import { contrastTextColor } from "@/lib/color";
import { isProActive } from "@/lib/pro";
import { ArrowUpRight } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-4">
      <dt className="font-mono text-[11px] uppercase tracking-widest text-stone-500 dark:text-stone-400">
        {label}
      </dt>
      <dd className="text-sm text-stone-900 dark:text-stone-100">{children}</dd>
    </div>
  );
}

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [t, format] = await Promise.all([
    getTranslations("Account"),
    getFormatter(),
  ]);
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "id, username, full_name, accent_color, cv_data, updated_at, is_pro, pro_expires_at"
    )
    .eq("id", user?.id)
    .single();

  const cv = mergeCvData(profile?.cv_data);
  const displayName =
    cv.profile.fullName || profile?.full_name || profile?.username || t("fallbackName");
  const photoUrl = cv.profile.photoUrl;
  const accent = profile?.accent_color ?? "#3b82f6";
  const publicUrl = profile?.username ? `/p/${profile.username}` : null;
  const isPro = isProActive(profile);
  const dateFormat = {
    day: "2-digit",
    month: "short",
    year: "numeric",
  } as const;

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

        <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Left column: identity + details + sign out */}
          <div className="flex w-full flex-col gap-6 lg:w-80 lg:shrink-0">
            <Card className="p-6">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 rounded-sm border border-stone-200 object-cover dark:border-stone-700"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-sm border border-stone-200 bg-stone-50 font-serif text-2xl text-stone-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-400">
                  {initials(displayName)}
                </div>
              )}
              <div className="mt-4 flex items-center gap-2">
                <h2 className="font-serif text-2xl text-stone-900 dark:text-stone-100">
                  {displayName}
                </h2>
                {isPro ? (
                  <span
                    className="inline-flex items-center rounded-sm px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-widest"
                    style={{
                      backgroundColor: accent,
                      color: contrastTextColor(accent),
                    }}
                  >
                    Pro
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-sm border border-stone-300 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-stone-500 dark:border-stone-600 dark:text-stone-400">
                    {t("plan.free")}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-400">
                {user?.email}
              </p>
            </Card>

            <Card>
              <div className="border-b border-stone-200 px-6 py-4 dark:border-stone-800">
                <h2 className="font-serif text-lg text-stone-900 dark:text-stone-100">
                  {t("details.title")}
                </h2>
              </div>
              <dl className="divide-y divide-stone-200 dark:divide-stone-800">
                <DetailRow label={t("details.email")}>
                  {user?.email ?? "—"}
                </DetailRow>
                <DetailRow label={t("details.username")}>
                  {profile?.username ?? "—"}
                </DetailRow>
                <DetailRow label={t("details.name")}>
                  {profile?.full_name ?? "—"}
                </DetailRow>
                <DetailRow label={t("details.accentColor")}>
                  <span className="flex items-center gap-2">
                    <span
                      className="inline-block h-4 w-4 rounded-sm border border-stone-200 dark:border-stone-700"
                      style={{ backgroundColor: accent }}
                    />
                    <span className="font-mono text-xs text-stone-500 dark:text-stone-400">
                      {accent}
                    </span>
                  </span>
                </DetailRow>
                <DetailRow label={t("details.plan")}>
                  {isPro
                    ? profile?.pro_expires_at
                      ? t("plan.expires", {
                          date: format.dateTime(
                            new Date(profile.pro_expires_at),
                            dateFormat
                          ),
                        })
                      : t("plan.lifetime")
                    : t("plan.free")}
                </DetailRow>
              </dl>
            </Card>

            <form action={signOut}>
              <input type="hidden" name="locale" value={locale} />
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
              >
                {t("signOut")}
              </button>
            </form>
          </div>

          {/* Right column: CV management + danger zone */}
          <div className="flex w-full flex-1 flex-col gap-6">
            <Card className="p-6">
              <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
                {t("cv.title")}
              </h2>
              <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                {t("cv.description")}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                {publicUrl && (
                  <a
                    href={publicUrl}
                    className="font-mono text-xs text-stone-500 underline-offset-2 hover:underline dark:text-stone-400"
                  >
                    {publicUrl}
                  </a>
                )}
                {profile?.updated_at && (
                  <span className="font-mono text-xs text-stone-400 dark:text-stone-500">
                    {t("cv.updated", {
                      date: format.dateTime(
                        new Date(profile.updated_at),
                        dateFormat
                      ),
                    })}
                  </span>
                )}
              </div>
              <div className="mt-6 flex flex-col gap-3">
                <Link
                  href="/account/editor"
                  className="inline-flex items-center justify-center rounded-md border border-transparent px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: accent,
                    color: contrastTextColor(accent),
                  }}
                >
                  {t("cv.edit")}
                </Link>
                {publicUrl && (
                  <a
                    href={publicUrl}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
                  >
                    {t("cv.viewPublic")}
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                )}
                <Link
                  href="/account/analytics"
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
                >
                  {t("cv.analytics")}
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </Card>

            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-red-600 dark:text-red-400">
                {t("danger.eyebrow")}
              </p>
              <Card className="mt-3">
                <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
                      {t("danger.title")}
                    </h2>
                    <p className="mt-1 max-w-md text-sm text-stone-600 dark:text-stone-400">
                      {t("danger.description")}
                    </p>
                  </div>
                  <DeleteAccountButton locale={locale} />
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
