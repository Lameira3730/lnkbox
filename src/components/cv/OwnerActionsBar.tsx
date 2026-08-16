"use client";

import { Eye, LayoutGrid, Pencil, Save } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { CvData, CvLocale, PdfSettings } from "@/types/database";
import { AtsPdfButton } from "@/components/cv/AtsPdfButton";
import { Button } from "@/components/ui/Button";

const buttonClass =
  "inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100";

interface OwnerActionsBarProps {
  username: string;
  cv: CvData;
  cvLocale: CvLocale;
  isPro: boolean;
  /** "public" = viewing your own public page; "editor" = editing the CV. */
  mode: "public" | "editor";
  onPdfSettingsSaved?: (settings: PdfSettings) => void;
  onSave?: () => void;
  isSaving?: boolean;
  accentColor?: string;
}

/**
 * Owner-only action buttons pinned to the top-right corner of the page,
 * below the sticky SiteHeader. Used on the public page (/p/[username]) and
 * on the editor (/account/editor). Not shown to anonymous visitors.
 */
export function OwnerActionsBar({
  username,
  cv,
  cvLocale,
  isPro,
  mode,
  onPdfSettingsSaved,
  onSave,
  isSaving,
  accentColor,
}: OwnerActionsBarProps) {
  const t = useTranslations("Editor");
  const isEditor = mode === "editor";
  const pageHref = `/p/${username}`;

  return (
    <div className="fixed right-6 top-20 z-30 flex max-w-[calc(100vw-3rem)] flex-wrap justify-end gap-2">
      <Link
        href={isEditor ? pageHref : "/account/editor"}
        className={buttonClass}
      >
        {isEditor ? (
          <Eye className="h-3.5 w-3.5" aria-hidden />
        ) : (
          <Pencil className="h-3.5 w-3.5" aria-hidden />
        )}
        {isEditor ? t("actions.viewPage") : t("actions.editCv")}
      </Link>
      <Link
        href={`${pageHref}?layout=1`}
        className={buttonClass}
      >
        <LayoutGrid className="h-3.5 w-3.5" aria-hidden />
        {t("actions.changeLayout")}
      </Link>
      {isEditor && onSave && (
        <Button
          type="button"
          accentColor={accentColor}
          onClick={onSave}
          disabled={isSaving}
          className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium transition-colors"
        >
          <Save className="h-3.5 w-3.5" aria-hidden />
          {isSaving ? t("status.saving") : t("actions.saveCv")}
        </Button>
      )}
      <AtsPdfButton
        cv={cv}
        cvLocale={cvLocale}
        username={username}
        isPro={isPro}
        onSettingsSaved={onPdfSettingsSaved}
      />
    </div>
  );
}
