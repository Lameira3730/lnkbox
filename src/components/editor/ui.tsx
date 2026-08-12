"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

interface FieldProps {
  label: string;
  children: ReactNode;
}

export function Field({ label, children }: FieldProps) {
  return (
    <label className="flex flex-col gap-1.5">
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
  return (
    <div className="rounded-md border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
      <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3 dark:border-stone-800">
        <p className="flex items-baseline gap-2 font-medium text-stone-900 dark:text-stone-100">
          <span className="font-mono text-xs text-stone-400 dark:text-stone-500">
            {String(index + 1).padStart(2, "0")}
          </span>
          {title}
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            aria-label="Move up"
            className="flex h-7 w-7 items-center justify-center rounded-sm border border-stone-200 text-stone-400 transition-colors hover:border-stone-400 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-30 dark:border-stone-700 dark:text-stone-500 dark:hover:border-stone-600 dark:hover:text-stone-100"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            aria-label="Move down"
            className="flex h-7 w-7 items-center justify-center rounded-sm border border-stone-200 text-stone-400 transition-colors hover:border-stone-400 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-30 dark:border-stone-700 dark:text-stone-500 dark:hover:border-stone-600 dark:hover:text-stone-100"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove"
            className="flex h-7 w-7 items-center justify-center rounded-sm border border-stone-200 text-stone-400 transition-colors hover:border-red-400 hover:text-red-600 dark:border-stone-700 dark:text-stone-500 dark:hover:border-red-600 dark:hover:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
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
