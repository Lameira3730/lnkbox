"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Columns2, GripVertical, Rows2 } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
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
import { hasSectionContent, SectionBox } from "@/components/cv/SectionBox";
import { IdentityCard } from "@/components/cv/IdentityCard";
import { saveLayout } from "@/app/auth/actions";
import { contrastTextColor } from "@/lib/color";

interface CvLayoutClientProps {
  profile: {
    username: string;
    full_name: string | null;
    accent_color: string;
    cv_data: CvData;
  };
  cvLocale: CvLocale;
}

export function CvLayoutClient({ profile, cvLocale }: CvLayoutClientProps) {
  const router = useRouter();
  const t = useTranslations("Editor");
  const cv = mergeCvData(profile.cv_data);
  const customIds = cv.customSections.map((s) => s.id);

  const [order, setOrder] = useState<SectionOrderEntry[]>(() =>
    normalizeSectionOrder(cv.sectionOrder, customIds).filter(
      (entry) => entry !== "identity"
    )
  );
  const [side, setSide] = useState<Record<string, SectionSide>>(() =>
    cv.sectionLayout ?? {}
  );
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [overPos, setOverPos] = useState<"before" | "after">("after");
  const [columnOver, setColumnOver] = useState<SectionSide | "one" | null>(null);
  const [view, setView] = useState<"two" | "one">(cv.viewMode === "one" ? "one" : "two");
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const accent = profile.accent_color;
  const name = cv.profile.fullName || profile.full_name || profile.username;

  function sideOf(entry: SectionOrderEntry): SectionSide {
    return side[entryId(entry)] ?? defaultSectionSide(entryId(entry));
  }

  const visible = order.filter((entry) => hasSectionContent(cv, entry));
  const leftColumn = visible.filter((entry) => sideOf(entry) === "left");
  const rightColumn = visible.filter((entry) => sideOf(entry) === "right");

  function resetDrag() {
    setDragId(null);
    setOverId(null);
    setOverPos("after");
    setColumnOver(null);
  }

  function handleDragStart(e: React.DragEvent, id: string) {
    // dataTransfer is required for the drag to start in Firefox.
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
    setDragId(id);
  }

  function handleDragOverBox(e: React.DragEvent, id: string) {
    if (!dragId) return;
    if (dragId === id) {
      // Hovering the dragged box itself — clear any stale indicator.
      e.preventDefault();
      setOverId(null);
      setColumnOver(null);
      return;
    }
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const rect = e.currentTarget.getBoundingClientRect();
    setOverId(id);
    setOverPos(e.clientY < rect.top + rect.height / 2 ? "before" : "after");
    setColumnOver(null);
  }

  function handleDragOverColumn(e: React.DragEvent, col: SectionSide | "one") {
    if (!dragId) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("[data-section-id]")) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setColumnOver(col);
    setOverId(null);
  }

  /** Moves the dragged entry to `insertAt` (in the flat order) and gives it `col`. */
  function commitMove(
    draggedId: string,
    col: SectionSide | "one",
    insertAt: number
  ) {
    const draggedEntry = order.find((entry) => entryId(entry) === draggedId);
    if (!draggedEntry) return;
    const next = order.filter((entry) => entryId(entry) !== draggedId);
    next.splice(insertAt, 0, draggedEntry);
    setOrder(next);
    // In one-column view there is no side to assign — keep the current side.
    setSide((prev) => ({
      ...prev,
      [draggedId]: col === "one" ? sideOf(draggedEntry) : col,
    }));
    resetDrag();
  }

  function handleDropOnBox(e: React.DragEvent, id: string) {
    e.preventDefault();
    const dragged = dragId ?? e.dataTransfer.getData("text/plain");
    if (!dragged || dragged === id) return;
    const targetEntry = order.find((entry) => entryId(entry) === id);
    if (!targetEntry) return;
    const next = order.filter((entry) => entryId(entry) !== dragged);
    const targetIndex = next.findIndex((entry) => entryId(entry) === id);
    if (targetIndex === -1) return;
    const insertAt = overPos === "before" ? targetIndex : targetIndex + 1;
    commitMove(
      dragged,
      view === "one" ? "one" : sideOf(targetEntry),
      insertAt
    );
  }

  function handleDropOnColumn(e: React.DragEvent, col: SectionSide | "one") {
    const target = e.target as HTMLElement | null;
    if (target?.closest("[data-section-id]")) return; // the box handler owns drops on boxes
    e.preventDefault();
    const dragged = dragId ?? e.dataTransfer.getData("text/plain");
    if (!dragged) return;
    const next = order.filter((entry) => entryId(entry) !== dragged);
    let insertAt = next.length;
    if (col !== "one") {
      const lastInColumn = [...next]
        .reverse()
        .find((entry) => sideOf(entry) === col);
      insertAt = lastInColumn ? next.indexOf(lastInColumn) + 1 : 0;
    }
    commitMove(dragged, col, insertAt);
  }

  function handleDone() {
    setStatus("saving");
    setError(null);
    startTransition(async () => {
      const result = await saveLayout({
        sectionOrder: order,
        sectionLayout: side,
        viewMode: view,
      });
      if (result?.error) {
        setStatus("error");
        setError(t("status.error"));
        return;
      }
      router.replace(`/p/${profile.username}`);
      router.refresh();
    });
  }

  function renderColumn(entries: SectionOrderEntry[], col: SectionSide | "one") {
    const isColumnTarget = columnOver === col && !overId;
    return (
      <div
        data-column={col}
        onDragOver={(e) => handleDragOverColumn(e, col)}
        onDrop={(e) => handleDropOnColumn(e, col)}
        className={`flex flex-col gap-4 rounded-md transition-colors ${
          isColumnTarget
            ? "outline-2 outline-dashed outline-offset-2 outline-stone-400 dark:outline-stone-600"
            : ""
        }`}
      >
        {entries.map((entry) => {
          const id = entryId(entry);
          const isDragged = dragId === id;
          const isOver = overId === id;
          return (
            <div
              key={id}
              data-section-id={id}
              draggable
              onDragStart={(e) => handleDragStart(e, id)}
              onDragOver={(e) => handleDragOverBox(e, id)}
              onDrop={(e) => handleDropOnBox(e, id)}
              onDragEnd={resetDrag}
              aria-grabbed={isDragged}
              className={`relative select-none ${
                isDragged
                  ? "opacity-40"
                  : "cursor-grab active:cursor-grabbing"
              }`}
            >
              {isOver && overPos === "before" && (
                <div
                  className="pointer-events-none absolute -top-[3px] left-0 right-0 h-0.5"
                  style={{ backgroundColor: accent }}
                />
              )}
              {isOver && overPos === "after" && (
                <div
                  className="pointer-events-none absolute -bottom-[3px] left-0 right-0 h-0.5"
                  style={{ backgroundColor: accent }}
                />
              )}
              <SectionBox
                cv={cv}
                entry={entry}
                accent={accent}
                cvLocale={cvLocale}
                action={
                  <GripVertical
                    className="h-4 w-4 shrink-0 text-stone-400 dark:text-stone-500"
                    aria-hidden
                  />
                }
              />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-stone-950">
      {/* Toolbar — replaces the site header in layout mode */}
      <div className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 backdrop-blur dark:border-stone-800 dark:bg-stone-900/95">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3">
          <div className="flex items-center gap-3">
            <span className="font-serif text-lg text-stone-900 dark:text-stone-100">
              LnkBox
            </span>
            <span className="rounded-sm border border-stone-200 bg-stone-50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
              {t("layout.mode")}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <p className="hidden font-mono text-xs text-stone-500 lg:block dark:text-stone-400">
              {view === "two"
                ? t("layout.twoColumnHelp")
                : t("layout.oneColumnHelp")}
            </p>
          </div>
        </div>
        {error && (
          <div className="border-t border-red-200 bg-red-50 px-6 py-2 dark:border-red-900 dark:bg-red-950/30">
            <p className="mx-auto max-w-6xl text-sm text-red-700 dark:text-red-400">
              {error}
            </p>
          </div>
        )}
      </div>

      <main className="py-8 sm:py-10">
        {view === "two" ? (
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-6 lg:grid-cols-[24rem_1fr] lg:items-start">
            {/* Left sidebar: pinned identity card + the boxes assigned to the left side */}
            <div className="flex flex-col gap-4 lg:sticky lg:top-24">
              <IdentityCard cv={cv} name={name} accent={accent} />
              {renderColumn(leftColumn, "left")}
            </div>

            {/* Right column boxes */}
            <div className="flex flex-col gap-4">
              {renderColumn(rightColumn, "right")}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6">
            <IdentityCard cv={cv} name={name} accent={accent} />
            {renderColumn(visible, "one")}
          </div>
        )}
      </main>

      {/* Bottom action bar */}
      <div className="sticky bottom-0 z-20 border-t border-stone-200 bg-white/95 backdrop-blur dark:border-stone-800 dark:bg-stone-900/95">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3">
          <div className="flex items-center rounded-md border border-stone-200 p-0.5 dark:border-stone-800">
            <button
              type="button"
              onClick={() => setView("two")}
              aria-pressed={view === "two"}
              aria-label={t("layout.twoColumns")}
              title={t("layout.twoColumns")}
              className={`rounded-sm p-1.5 transition-colors ${
                view === "two"
                  ? ""
                  : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
              }`}
              style={
                view === "two"
                  ? { backgroundColor: accent, color: contrastTextColor(accent) }
                  : undefined
              }
            >
              <Columns2 className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setView("one")}
              aria-pressed={view === "one"}
              aria-label={t("layout.oneColumn")}
              title={t("layout.oneColumn")}
              className={`rounded-sm p-1.5 transition-colors ${
                view === "one"
                  ? ""
                  : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
              }`}
              style={
                view === "one"
                  ? { backgroundColor: accent, color: contrastTextColor(accent) }
                  : undefined
              }
            >
              <Rows2 className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/account/editor"
              className="inline-flex items-center justify-center rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
            >
              {t("actions.cancel")}
            </Link>
            <button
              type="button"
              onClick={handleDone}
              disabled={isPending || status === "saving"}
              className="inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                backgroundColor: accent,
                color: contrastTextColor(accent),
              }}
            >
              {status === "saving" ? t("status.saving") : t("layout.done")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
