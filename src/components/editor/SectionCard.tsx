"use client";

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

export interface SectionControls {
  index: number;
  total: number;
  onMove: (direction: -1 | 1) => void;
}

interface SectionCardProps {
  title: string;
  description?: string;
  step?: number;
  children: ReactNode;
  index?: number;
  total?: number;
  onMove?: (direction: -1 | 1) => void;
  onRemove?: () => void;
}

export function SectionCard({
  title,
  description,
  step,
  children,
  index,
  total,
  onMove,
  onRemove,
}: SectionCardProps) {
  const t = useTranslations("Editor");

  return (
    <Card>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 p-6 pb-5 dark:border-stone-800">
        <div className="flex items-baseline gap-3">
          {step !== undefined && (
            <span className="font-mono text-xs text-stone-400 dark:text-stone-500 shrink-0">
              {String(step).padStart(2, "0")}
            </span>
          )}
          <div className="flex flex-col gap-1">
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">{title}</h2>
            {description && (
              <p className="text-sm text-stone-500 dark:text-stone-400">{description}</p>
            )}
          </div>
        </div>
        {index !== undefined && total !== undefined && onMove && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onMove(-1)}
              disabled={index === 0}
              aria-label={t("actions.moveUp")}
              className="flex h-8 w-8 items-center justify-center rounded-sm border border-stone-200 text-stone-400 transition-colors hover:border-stone-400 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-30 dark:border-stone-700 dark:text-stone-500 dark:hover:border-stone-600 dark:hover:text-stone-100"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onMove(1)}
              disabled={index === total - 1}
              aria-label={t("actions.moveDown")}
              className="flex h-8 w-8 items-center justify-center rounded-sm border border-stone-200 text-stone-400 transition-colors hover:border-stone-400 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-30 dark:border-stone-700 dark:text-stone-500 dark:hover:border-stone-600 dark:hover:text-stone-100"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                aria-label={t("actions.removeSection")}
                className="flex h-8 w-8 items-center justify-center rounded-sm border border-stone-200 text-stone-400 transition-colors hover:border-red-400 hover:text-red-600 dark:border-stone-700 dark:text-stone-500 dark:hover:border-red-600 dark:hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-5 px-6 pb-6">{children}</div>
    </Card>
  );
}
