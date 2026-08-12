"use client";

import { useItemList, newId } from "../useItemList";
import { Field, ItemCard, AddButton } from "../ui";
import { SectionCard, type SectionControls } from "../SectionCard";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { InstitutionInput } from "../InstitutionInput";
import type { EducationItem } from "@/types/database";
import { partialDateToNumber } from "@/lib/date";

/** Newest first: by end date, falling back to start date. */
function byDateDesc(a: EducationItem, b: EducationItem): number {
  const key = (item: EducationItem): number =>
    partialDateToNumber(item.endDate) ??
    partialDateToNumber(item.startDate) ??
    Number.NEGATIVE_INFINITY;
  return key(b) - key(a);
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
  const { items: list, add, update, remove, move } = useItemList(
    items,
    onChange,
    byDateDesc
  );

  return (
    <SectionCard
      step={step}
      title="Education"
      description="Academic background and certifications."
      {...(cardControls ?? {})}
    >
      {list.map((item, index) => (
        <ItemCard
          key={item.id}
          title={item.degree || item.institution || "New education"}
          index={index}
          total={list.length}
          onRemove={() => remove(item.id)}
          onMove={(direction) => move(item.id, direction)}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Degree">
              <Input
                value={item.degree}
                onChange={(e) => update(item.id, { degree: e.target.value })}
                placeholder="BSc in Computer Engineering"
              />
            </Field>
            <Field label="Institution">
              <InstitutionInput
                value={item.institution}
                onChange={(value) =>
                  update(item.id, { institution: value })
                }
              />
            </Field>
            <Field label="Start">
              <Input
                type="month"
                value={item.startDate ?? ""}
                onChange={(e) => update(item.id, { startDate: e.target.value })}
              />
            </Field>
            <Field label="End">
              <Input
                type="month"
                value={item.endDate ?? ""}
                onChange={(e) => update(item.id, { endDate: e.target.value })}
              />
            </Field>
            <Field label="Description">
              <Textarea
                value={item.description ?? ""}
                onChange={(e) =>
                  update(item.id, { description: e.target.value })
                }
                rows={3}
                placeholder="Additional details..."
              />
            </Field>
          </div>
        </ItemCard>
      ))}
      <AddButton onClick={() => add({ id: newId(), degree: "", institution: "" })}>
        Add education
      </AddButton>
    </SectionCard>
  );
}
