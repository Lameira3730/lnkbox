"use client";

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
  return (
    <SectionCard
      step={step}
      title="About"
      description="A short summary about you."
      {...(cardControls ?? {})}
    >
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        placeholder="Describe your experience and goals... **Markdown supported**"
      />
      <p className="font-mono text-[11px] text-stone-400 dark:text-stone-500">
        Supports Markdown — headings, lists, links, code and more (GitHub style).
      </p>
    </SectionCard>
  );
}
