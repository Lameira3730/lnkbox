"use client";

import Link from "next/link";
import { Eye, LayoutGrid, Pencil } from "lucide-react";
import type { CvData, PdfSettings } from "@/types/database";
import { AtsPdfButton } from "@/components/cv/AtsPdfButton";

const buttonClass =
  "inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100";

interface OwnerActionsBarProps {
  username: string;
  cv: CvData;
  isPro: boolean;
  /** "public" = viewing your own public page; "editor" = editing the CV. */
  mode: "public" | "editor";
  onPdfSettingsSaved?: (settings: PdfSettings) => void;
}

/**
 * Owner-only action buttons pinned to the top-right corner of the page,
 * below the sticky SiteHeader. Used on the public page (/p/[username]) and
 * on the editor (/account/editor). Not shown to anonymous visitors.
 */
export function OwnerActionsBar({
  username,
  cv,
  isPro,
  mode,
  onPdfSettingsSaved,
}: OwnerActionsBarProps) {
  const isEditor = mode === "editor";
  const pageHref = `/p/${username}`;

  return (
    <div className="fixed right-6 top-20 z-50 flex max-w-[calc(100vw-3rem)] flex-wrap justify-end gap-2">
      <Link
        href={isEditor ? pageHref : "/account/editor"}
        className={buttonClass}
      >
        {isEditor ? (
          <Eye className="h-3.5 w-3.5" aria-hidden />
        ) : (
          <Pencil className="h-3.5 w-3.5" aria-hidden />
        )}
        {isEditor ? "View page" : "Edit CV"}
      </Link>
      <Link
        href={`${pageHref}?layout=1`}
        className={buttonClass}
      >
        <LayoutGrid className="h-3.5 w-3.5" aria-hidden />
        Change layout
      </Link>
      <AtsPdfButton
        cv={cv}
        username={username}
        isPro={isPro}
        onSettingsSaved={onPdfSettingsSaved}
      />
    </div>
  );
}
