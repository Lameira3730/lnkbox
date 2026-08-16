import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { EditorClient } from "@/components/editor/EditorClient";
import { isCvLocale, mergeCvData } from "@/types/database";
import { isProActive } from "@/lib/pro";
import { contrastTextColor } from "@/lib/color";

export default async function EditorPage() {
  const t = await getTranslations("Editor");
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, full_name, accent_color, cv_data, cv_locale, is_pro, pro_expires_at")
    .eq("id", user?.id)
    .single();

  const accentColor = profile?.accent_color ?? "#3b82f6";
  const cvData = mergeCvData(profile?.cv_data);
  const cvLocale = isCvLocale(profile?.cv_locale) ? profile.cv_locale : "pt";
  const isPro = isProActive(profile);

  return (
    <main className="min-h-screen bg-stone-100 dark:bg-stone-950">
      <SiteHeader />
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
          {t("page.eyebrow")}
        </p>
        <div className="mt-2 flex items-center gap-2">
          <h1 className="font-serif text-4xl text-stone-900 dark:text-stone-100">
            {t("page.title")}
          </h1>
          {isPro ? (
            <span
              className="inline-flex items-center rounded-sm px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-widest"
              style={{
                backgroundColor: accentColor,
                color: contrastTextColor(accentColor),
              }}
            >
              {t("page.pro")}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-sm border border-stone-300 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-stone-500 dark:border-stone-600 dark:text-stone-400">
              {t("page.free")}
            </span>
          )}
        </div>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
          {t("page.description")}
        </p>
        <div className="mt-8">
          <EditorClient
            username={profile?.username}
            accentColor={accentColor}
            initialCvData={cvData}
            initialCvLocale={cvLocale}
            isPro={isPro}
          />
        </div>
      </div>
    </main>
  );
}
