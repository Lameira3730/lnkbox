"use client";

import { useTranslations } from "next-intl";
import { SectionCard, type SectionControls } from "@/components/editor/SectionCard";
import { Textarea } from "@/components/ui/Textarea";

interface AboutSectionProps {
  value: string;
  onChange: (value: string) => void;
  step?: number;
  cardControls?: SectionControls;
}

export function AboutSection({
  value,
  onChange,
  step,
  cardControls,
}: AboutSectionProps) {
  const t = useTranslations("Editor");

  return (
    <SectionCard
      step={step}
      title={t("sections.about.title")}
      description={t("sections.about.description")}
      {...(cardControls ?? {})}
    >
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        placeholder={t("sections.about.placeholder")}
      />
      <p className="font-mono text-[11px] text-stone-400 dark:text-stone-500">
        {t("sections.about.markdownHelp")}
      </p>
    </SectionCard>
  );
}
