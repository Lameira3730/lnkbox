"use client";

import { useTranslations } from "next-intl";
import { useItemList, newId } from "../useItemList";
import { Field, ItemCard, AddButton } from "../ui";
import { SectionCard, type SectionControls } from "../SectionCard";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import type { CustomSection } from "@/types/database";

interface CustomSectionCardProps {
  section: CustomSection;
  onChange: (next: CustomSection) => void;
  onRemove: () => void;
  step?: number;
  cardControls?: SectionControls;
}

export function CustomSectionCard({
  section,
  onChange,
  onRemove,
  step,
  cardControls,
}: CustomSectionCardProps) {
  const t = useTranslations("Editor.sections.custom");
  const { items: entries, add, update, remove, move } = useItemList(
    section.entries,
    (entries) => onChange({ ...section, entries })
  );

  return (
    <SectionCard
      step={step}
      title={section.title || t("title")}
      description={t("description")}
      {...(cardControls ?? {})}
      onRemove={onRemove}
    >
      <Field label={t("sectionTitle")}>
        <Input
          value={section.title}
          onChange={(e) => onChange({ ...section, title: e.target.value })}
          placeholder={t("sectionTitlePlaceholder")}
        />
      </Field>

      {entries.map((entry, index) => (
        <ItemCard
          key={entry.id}
          title={entry.title || t("newItem")}
          index={index}
          total={entries.length}
          onRemove={() => remove(entry.id)}
          onMove={(direction) => move(entry.id, direction)}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t("entryTitle")}>
              <Input
                value={entry.title}
                onChange={(e) => update(entry.id, { title: e.target.value })}
                placeholder={t("entryTitlePlaceholder")}
              />
            </Field>
            <Field label={t("subtitle")}>
              <Input
                value={entry.subtitle ?? ""}
                onChange={(e) => update(entry.id, { subtitle: e.target.value })}
                placeholder={t("subtitlePlaceholder")}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label={t("itemDescription")}>
                <Textarea
                  value={entry.description ?? ""}
                  onChange={(e) =>
                    update(entry.id, { description: e.target.value })
                  }
                  rows={3}
                  placeholder={t("descriptionPlaceholder")}
                />
              </Field>
            </div>
          </div>
        </ItemCard>
      ))}

      <AddButton onClick={() => add({ id: newId(), title: "" })}>
        {t("add")}
      </AddButton>
    </SectionCard>
  );
}
