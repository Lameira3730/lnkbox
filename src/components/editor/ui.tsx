"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

interface FieldProps {
  label: string;
  children: ReactNode;
  className?: string;
}

export function Field({ label, children, className }: FieldProps) {
  return (
    <label className={`flex flex-col gap-1.5 ${className || ""}`}>
      <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-stone-500 dark:text-stone-400">
        {label}
      </span>
      {children}
    </label>
  );
}

interface ItemCardProps {
  title: string;
  index: number;
  total: number;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
  children: ReactNode;
}

export function ItemCard({
  title,
  index,
  total,
  onRemove,
  onMove,
  children,
}: ItemCardProps) {
  const t = useTranslations("Editor");

  return (
    <div className="rounded-md border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
      <div className="flex flex-wrap items-center justify-between border-b border-stone-200 px-4 py-3 dark:border-stone-800 gap-2">
        <p className="flex items-baseline gap-2 font-medium text-stone-900 dark:text-stone-100">
          <span className="font-mono text-xs text-stone-400 dark:text-stone-500 shrink-0">
            {String(index + 1).padStart(2, "0")}
          </span>
          {title}
        </p>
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
          <button
            type="button"
            onClick={onRemove}
            aria-label={t("actions.remove")}
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-stone-200 text-stone-400 transition-colors hover:border-red-400 hover:text-red-600 dark:border-stone-700 dark:text-stone-500 dark:hover:border-red-600 dark:hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-4 p-4">{children}</div>
    </div>
  );
}

interface AddButtonProps {
  onClick: () => void;
  children: ReactNode;
}

export function AddButton({ onClick, children }: AddButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 self-start rounded-md border border-dashed border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-600 transition-colors hover:border-stone-500 hover:text-stone-900 dark:border-stone-700 dark:text-stone-400 dark:hover:border-stone-500 dark:hover:text-stone-100"
    >
      <Plus className="h-4 w-4" />
      {children}
    </button>
  );
}
