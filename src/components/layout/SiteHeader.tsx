import { createClient } from "@/lib/supabase/server";
import { Wordmark } from "@/components/layout/Wordmark";
import { SiteNav } from "@/components/layout/SiteNav";
import { mergeCvData } from "@/types/database";

export async function SiteHeader() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let name: string | undefined;
  let photoUrl: string | undefined;

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, username, cv_data")
      .eq("id", user.id)
      .single();

    const cv = mergeCvData(profile?.cv_data);
    name =
      profile?.username ||
      cv.profile.fullName ||
      profile?.full_name ||
      undefined;
    photoUrl = cv.profile.photoUrl || undefined;
  }

  return (
    <header className="sticky top-0 z-[10000] border-b border-stone-200 bg-white/85 backdrop-blur-sm dark:border-stone-800 dark:bg-stone-950/85">
      <div className="flex h-16 w-full items-center justify-between gap-4 px-6 sm:px-10 lg:px-16">
        <Wordmark />
        <SiteNav
          user={
            user ? { email: user.email ?? undefined, name, photoUrl } : null
          }
        />
      </div>
    </header>
  );
}
