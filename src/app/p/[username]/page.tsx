import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CvPage } from "@/components/cv/CvPage";
import { CvLayoutClient } from "@/components/cv/CvLayoutClient";
import { Watermark } from "@/components/Watermark";
import { mergeCvData } from "@/types/database";
import type { CvData } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PublicCvPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ layout?: string }>;
}) {
  const { username } = await params;
  const { layout } = await searchParams;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, full_name, accent_color, cv_data")
    .eq("username", username)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  // Merge com os defaults para tolerar cv_data incompletos na BD
  const cv_data = mergeCvData(data.cv_data as Partial<CvData> | null | undefined);

  const profile = {
    id: data.id,
    username: data.username,
    full_name: data.full_name,
    accent_color: data.accent_color ?? "#3b82f6",
    cv_data,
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
        return <CvLayoutClient profile={profile} />;
      }
    }
  }

  return (
    <>
      <Watermark username={profile.username} />
      <CvPage profile={profile} />
    </>
  );
}
