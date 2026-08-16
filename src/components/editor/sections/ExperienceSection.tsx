"use client";

import { useTranslations } from "next-intl";
import { useItemList, newId } from "../useItemList";
import { Field, ItemCard, AddButton } from "../ui";
import { SectionCard, type SectionControls } from "../SectionCard";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { PartialDateInput } from "../PartialDateInput";
import type { ExperienceItem } from "@/types/database";
import { partialDateToNumber } from "@/lib/date";

/** Newest first: ongoing roles on top, then by end date, falling back to start date. */
function byDateDesc(a: ExperienceItem, b: ExperienceItem): number {
  if (Boolean(a.current) !== Boolean(b.current)) return a.current ? -1 : 1;
  const aKey = partialDateToNumber(a.endDate) ?? partialDateToNumber(a.startDate);
  const bKey = partialDateToNumber(b.endDate) ?? partialDateToNumber(b.startDate);
  if (aKey === bKey) return 0;
  if (aKey === null) return 1;
  if (bKey === null) return -1;
  return bKey > aKey ? 1 : -1;
}

interface ExperienceSectionProps {
  items: ExperienceItem[];
  onChange: (items: ExperienceItem[]) => void;
  step?: number;
  cardControls?: SectionControls;
}

export function ExperienceSection({
  items,
  onChange,
  step,
  cardControls,
}: ExperienceSectionProps) {
  const t = useTranslations("Editor");
  const { items: list, add, update, remove, move } = useItemList(
    items,
    onChange,
    byDateDesc
  );

  return (
    <SectionCard
      step={step}
      title={t("sections.experience.title")}
      description={t("sections.experience.description")}
      {...(cardControls ?? {})}
    >
      {list.map((item, index) => (
        <ItemCard
          key={item.id}
          title={item.role || item.company || t("sections.experience.newItem")}
          index={index}
          total={list.length}
          onRemove={() => remove(item.id)}
          onMove={(direction) => move(item.id, direction)}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t("sections.experience.role")}>
              <Input
                value={item.role}
                onChange={(e) => update(item.id, { role: e.target.value })}
                placeholder={t("sections.experience.rolePlaceholder")}
              />
            </Field>
            <Field label={t("sections.experience.company")}>
              <Input
                value={item.company}
                onChange={(e) => update(item.id, { company: e.target.value })}
                placeholder={t("sections.experience.companyPlaceholder")}
              />
            </Field>
            <Field label={t("sections.experience.start")}>
              <PartialDateInput
                value={item.startDate}
                onChange={(startDate) => update(item.id, { startDate })}
              />
            </Field>
            <Field label={t("sections.experience.end")}>
              <PartialDateInput
                value={item.endDate}
                onChange={(endDate) => update(item.id, { endDate })}
                disabled={item.current}
              />
            </Field>
            <label className="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300">
              <input
                type="checkbox"
                checked={item.current ?? false}
                onChange={(e) =>
                  update(item.id, {
                    current: e.target.checked,
                    endDate: e.target.checked ? "" : item.endDate,
                  })
                }
                className="h-4 w-4 rounded-sm border-stone-300 accent-stone-900 dark:accent-stone-100"
              />
              {t("sections.experience.current")}
            </label>
            <Field label={t("sections.experience.itemDescription")}>
              <Textarea
                value={item.description ?? ""}
                onChange={(e) =>
                  update(item.id, { description: e.target.value })
                }
                rows={3}
                placeholder={t("sections.experience.descriptionPlaceholder")}
              />
            </Field>
          </div>
        </ItemCard>
      ))}
      <AddButton onClick={() => add({ id: newId(), role: "", company: "" })}>
        {t("sections.experience.add")}
      </AddButton>
    </SectionCard>
  );
}
