"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { SectionCard } from "@/components/editor/SectionCard";
import { contrastTextColor } from "@/lib/color";

const PRESETS = [
  "#b91c1c", // vermelho
  "#c2410c", // laranja
  "#a16207", // âmbar
  "#15803d", // verde
  "#0f766e", // teal
  "#1d4ed8", // azul
  "#6d28d9", // roxo
  "#be185d", // rosa
];

interface AccentColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  step?: number;
}

export function AccentColorPicker({
  value,
  onChange,
  step,
}: AccentColorPickerProps) {
  const t = useTranslations("Editor");

  return (
    <SectionCard
      step={step}
      title={t("accentColor.title")}
      description={t("accentColor.description")}
    >
      <div className="flex flex-wrap items-center gap-3">
        {PRESETS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => onChange(color)}
            aria-label={t("accentColor.selectColor", { color })}
            className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
              value === color
                ? "border-stone-900 dark:border-stone-100"
                : "border-stone-200 hover:border-stone-400 dark:border-stone-700 dark:hover:border-stone-500"
            }`}
            style={{ backgroundColor: color }}
          >
            {value === color && (
              <Check className="h-4 w-4 text-white" aria-hidden />
            )}
          </button>
        ))}
        <label className="ml-2 inline-flex items-center gap-2 text-sm text-stone-600 dark:text-stone-400">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="h-8 w-8 cursor-pointer rounded-md border border-stone-200 dark:border-stone-700"
            aria-label={t("accentColor.chooseCustom")}
          />
          {t("accentColor.custom")}
        </label>
      </div>
      <div className="mt-6 flex items-center gap-4 border-t border-stone-200 pt-4 dark:border-stone-800">
        <span className="font-mono text-[11px] uppercase tracking-widest text-stone-500 dark:text-stone-400">
          {t("accentColor.preview")}
        </span>
        <span
          className="inline-flex rounded-md px-3 py-1.5 text-sm font-medium"
          style={{ backgroundColor: value, color: contrastTextColor(value) }}
        >
          {t("accentColor.actionButton")}
        </span>
        <span
          className="inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium"
          style={{
            color: value,
            borderColor: value,
          }}
        >
          {t("accentColor.badge")}
        </span>
      </div>
    </SectionCard>
  );
}
