import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CvPage } from "@/components/cv/CvPage";
import { CvLayoutClient } from "@/components/cv/CvLayoutClient";
import { MobileLayoutBanner } from "@/components/layout/MobileLayoutBanner";
import { Watermark } from "@/components/Watermark";
import { isCvLocale, mergeCvData } from "@/types/database";
import type { CvData, CvLocale } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PublicCvPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ layout?: string; ref?: string }>;
}) {
  const { username } = await params;
  const { layout, ref } = await searchParams;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, full_name, accent_color, cv_data, cv_locale")
    .eq("username", username)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  // Merge com os defaults para tolerar cv_data incompletos na BD
  const cv_data = mergeCvData(data.cv_data as Partial<CvData> | null | undefined);
  const cvLocale: CvLocale = isCvLocale(data.cv_locale) ? data.cv_locale : "pt";

  const profile = {
    id: data.id,
    username: data.username,
    full_name: data.full_name,
    accent_color: data.accent_color ?? "#3b82f6",
    cv_data,
    cv_locale: cvLocale,
  };

  // ?layout=1 opens the drag-to-arrange layout mode — only for the owner.
  if (layout === "1") {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: ownProfile } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .maybeSingle();

      if (ownProfile?.username === data.username) {
        return <CvLayoutClient profile={profile} cvLocale={cvLocale} />;
      }
    }
  }

  return (
    <>
      <MobileLayoutBanner />
      <Watermark username={profile.username} />
      <CvPage profile={profile} cvLocale={cvLocale} refCompany={ref} />
    </>
  );
}
