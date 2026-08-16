"use client";

import { useTranslations } from "next-intl";
import { useItemList, newId } from "../useItemList";
import { Field, ItemCard, AddButton } from "../ui";
import { SectionCard, type SectionControls } from "../SectionCard";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { InstitutionInput } from "../InstitutionInput";
import { PartialDateInput } from "../PartialDateInput";
import type { EducationItem } from "@/types/database";
import { partialDateToNumber } from "@/lib/date";

/** Newest first: ongoing studies on top, then by end date, falling back to start date. */
function byDateDesc(a: EducationItem, b: EducationItem): number {
  if (Boolean(a.current) !== Boolean(b.current)) return a.current ? -1 : 1;
  const aKey = partialDateToNumber(a.endDate) ?? partialDateToNumber(a.startDate);
  const bKey = partialDateToNumber(b.endDate) ?? partialDateToNumber(b.startDate);
  if (aKey === bKey) return 0;
  if (aKey === null) return 1;
  if (bKey === null) return -1;
  return bKey > aKey ? 1 : -1;
}

interface EducationSectionProps {
  items: EducationItem[];
  onChange: (items: EducationItem[]) => void;
  step?: number;
  cardControls?: SectionControls;
}

export function EducationSection({
  items,
  onChange,
  step,
  cardControls,
}: EducationSectionProps) {
  const t = useTranslations("Editor");
  const { items: list, add, update, remove, move } = useItemList(
    items,
    onChange,
    byDateDesc
  );

  return (
    <SectionCard
      step={step}
      title={t("sections.education.title")}
      description={t("sections.education.description")}
      {...(cardControls ?? {})}
    >
      {list.map((item, index) => (
        <ItemCard
          key={item.id}
          title={item.degree || item.institution || t("sections.education.newItem")}
          index={index}
          total={list.length}
          onRemove={() => remove(item.id)}
          onMove={(direction) => move(item.id, direction)}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t("sections.education.degree")}>
              <Input
                value={item.degree}
                onChange={(e) => update(item.id, { degree: e.target.value })}
                placeholder={t("sections.education.degreePlaceholder")}
              />
            </Field>
            <Field label={t("sections.education.institution")}>
              <InstitutionInput
                value={item.institution}
                onChange={(value) =>
                  update(item.id, { institution: value })
                }
              />
            </Field>
            <Field label={t("sections.education.start")}>
              <PartialDateInput
                value={item.startDate}
                onChange={(startDate) => update(item.id, { startDate })}
              />
            </Field>
            <Field label={t("sections.education.end")}>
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
                onChange={(event) =>
                  update(item.id, {
                    current: event.target.checked,
                    endDate: event.target.checked ? "" : item.endDate,
                  })
                }
                className="h-4 w-4 rounded-sm border-stone-300 accent-stone-900 dark:accent-stone-100"
              />
              {t("sections.education.current")}
            </label>
            <Field label={t("sections.education.itemDescription")}>
              <Textarea
                value={item.description ?? ""}
                onChange={(e) =>
                  update(item.id, { description: e.target.value })
                }
                rows={3}
                placeholder={t("sections.education.descriptionPlaceholder")}
              />
            </Field>
          </div>
        </ItemCard>
      ))}
      <AddButton onClick={() => add({ id: newId(), degree: "", institution: "" })}>
        {t("sections.education.add")}
      </AddButton>
    </SectionCard>
  );
}
