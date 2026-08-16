"use client";

import { Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { SectionCard, type SectionControls } from "../SectionCard";

interface SkillsSectionProps {
  items: string[];
  onChange: (items: string[]) => void;
  step?: number;
  cardControls?: SectionControls;
}

export function SkillsSection({
  items,
  onChange,
  step,
  cardControls,
}: SkillsSectionProps) {
  const t = useTranslations("Editor.sections.skills");

  function update(index: number, value: string) {
    const next = [...items];
    next[index] = value;
    onChange(next);
  }

  function add() {
    onChange([...items, ""]);
  }

  function remove(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  return (
    <SectionCard
      step={step}
      title={t("title")}
      description={t("description")}
      {...(cardControls ?? {})}
    >
      {items.length === 0 && (
        <p className="text-sm text-stone-400 dark:text-stone-500">
          {t("empty")}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {items.map((skill, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-white px-2 py-1 text-sm text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300"
          >
            <input
              value={skill}
              onChange={(e) => update(index, e.target.value)}
              className="w-28 bg-transparent text-stone-700 focus:outline-none dark:text-stone-300"
              placeholder={t("placeholder")}
            />
            <button
              type="button"
              onClick={() => remove(index)}
              aria-label={t("removeAria")}
              className="text-stone-400 transition-colors hover:text-red-600 dark:text-stone-500 dark:hover:text-red-400"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}
      </div>
      <button
        type="button"
        onClick={add}
        className="inline-flex items-center gap-1.5 self-start rounded-md border border-dashed border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-600 transition-colors hover:border-stone-500 hover:text-stone-900 dark:border-stone-700 dark:text-stone-400 dark:hover:border-stone-500 dark:hover:text-stone-100"
      >
        <Plus className="h-4 w-4" />
        {t("add")}
      </button>
    </SectionCard>
  );
}
