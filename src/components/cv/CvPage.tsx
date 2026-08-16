import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import {
  defaultSectionSide,
  entryId,
  mergeCvData,
  normalizeSectionOrder,
  type CvData,
  type CvLocale,
  type SectionOrderEntry,
  type SectionSide,
} from "@/types/database";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Wordmark } from "@/components/layout/Wordmark";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { CvAutoRefresh } from "@/components/cv/CvAutoRefresh";
import { IdentityCard } from "@/components/cv/IdentityCard";
import { hasSectionContent, SectionBox } from "@/components/cv/SectionBox";
import { ViewTracker } from "@/components/cv/ViewTracker";
import { OwnerActionsBar } from "@/components/cv/OwnerActionsBar";
import { createClient } from "@/lib/supabase/server";
import { isProActive } from "@/lib/pro";

interface CvPageProps {
  profile: {
    id: string;
    username: string;
    full_name: string | null;
    accent_color: string;
    cv_data: CvData;
  };
  cvLocale: CvLocale;
  refCompany?: string;
}

export async function CvPage({ profile, cvLocale, refCompany }: CvPageProps) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // If the viewer is the profile owner, show owner-only actions.
  let isOwner = false;
  let isPro = false;
  if (user) {
    const { data: ownProfile } = await supabase
      .from("profiles")
      .select("username, is_pro, pro_expires_at")
      .eq("id", user.id)
      .maybeSingle();
    isOwner = ownProfile?.username === profile.username;
    isPro = isProActive(ownProfile);
  }

  const { cv_data: raw, accent_color: accent, full_name } = profile;
  const cv = mergeCvData(raw);

  const name = cv.profile.fullName || full_name || profile.username;

  const customIds = cv.customSections.map((s) => s.id);
  // The identity card is rendered pinned to the top of the left column.
  const order = normalizeSectionOrder(cv.sectionOrder, customIds).filter(
    (entry) => entry !== "identity"
  );
  const visible = order.filter((entry) => hasSectionContent(cv, entry));

  const sideOf = (entry: SectionOrderEntry): SectionSide =>
    cv.sectionLayout[entryId(entry)] ?? defaultSectionSide(entryId(entry));

  const leftColumn = visible.filter((entry) => sideOf(entry) === "left");
  const rightColumn = visible.filter((entry) => sideOf(entry) === "right");

  const renderBoxes = (entries: SectionOrderEntry[]): ReactNode[] =>
    entries.map((entry) => (
      <SectionBox
        key={entryId(entry)}
        cv={cv}
        entry={entry}
        accent={accent}
        cvLocale={cvLocale}
      />
    ));

  return (
    <>
      <CvAutoRefresh />
      {!isOwner && (
        <ViewTracker profileId={profile.id} refCompany={refCompany} />
      )}
      {user && <SiteHeader />}
      {!user && (
        <div className="fixed left-6 top-6 z-50 flex items-center gap-3">
          <span className="font-mono text-xs text-stone-400 dark:text-stone-500">
            Built with
          </span>
          <Wordmark />
        </div>
      )}
      {!user && (
        <div className="fixed right-6 top-6 z-50">
          <ThemeToggle />
        </div>
      )}
      {isOwner && (
        <OwnerActionsBar
          username={profile.username}
          cv={cv}
          cvLocale={cvLocale}
          isPro={isPro}
          mode="public"
        />
      )}
      <main
        className={`min-h-screen bg-stone-100 dark:bg-stone-950 ${
          user ? "py-10 sm:py-16" : "pb-10 pt-16 sm:pb-16 sm:pt-20"
        }`}
      >
        {cv.viewMode === "one" ? (
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6">
            <IdentityCard cv={cv} name={name} accent={accent} />
            {renderBoxes(visible)}
          </div>
        ) : (
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-6 lg:grid-cols-[24rem_1fr] lg:items-start">
            {/* Left sidebar: pinned identity card + the boxes assigned to the left side */}
            <div className="flex flex-col gap-4 lg:sticky lg:top-8">
              <IdentityCard cv={cv} name={name} accent={accent} />
              {renderBoxes(leftColumn)}
            </div>

            {/* Right column: remaining boxes in the user's order */}
            {rightColumn.length > 0 && (
              <div className="flex flex-col gap-4">{renderBoxes(rightColumn)}</div>
            )}
          </div>
        )}
      </main>
    </>
  );
}
