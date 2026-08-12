"use client";

import { useItemList, newId } from "../useItemList";
import { Field, ItemCard, AddButton } from "../ui";
import { SectionCard, type SectionControls } from "../SectionCard";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import type { ExperienceItem } from "@/types/database";
import { partialDateToNumber } from "@/lib/date";

/** Newest first: ongoing roles on top, then by end date, falling back to start date. */
function byDateDesc(a: ExperienceItem, b: ExperienceItem): number {
  const key = (item: ExperienceItem): number => {
    if (item.current) return Number.POSITIVE_INFINITY;
    const end = partialDateToNumber(item.endDate);
    if (end !== null) return end;
    return partialDateToNumber(item.startDate) ?? Number.NEGATIVE_INFINITY;
  };
  return key(b) - key(a);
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
  const { items: list, add, update, remove, move } = useItemList(
    items,
    onChange,
    byDateDesc
  );

  return (
    <SectionCard
      step={step}
      title="Experience"
      description="Your professional background."
      {...(cardControls ?? {})}
    >
      {list.map((item, index) => (
        <ItemCard
          key={item.id}
          title={item.role || item.company || "New experience"}
          index={index}
          total={list.length}
          onRemove={() => remove(item.id)}
          onMove={(direction) => move(item.id, direction)}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Role">
              <Input
                value={item.role}
                onChange={(e) => update(item.id, { role: e.target.value })}
                placeholder="Software Engineer"
              />
            </Field>
            <Field label="Company">
              <Input
                value={item.company}
                onChange={(e) => update(item.id, { company: e.target.value })}
                placeholder="Acme Inc."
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
              Current role
            </label>
            <Field label="Description">
              <Textarea
                value={item.description ?? ""}
                onChange={(e) =>
                  update(item.id, { description: e.target.value })
                }
                rows={3}
                placeholder="Responsibilities and achievements..."
              />
            </Field>
          </div>
        </ItemCard>
      ))}
      <AddButton onClick={() => add({ id: newId(), role: "", company: "" })}>
        Add experience
      </AddButton>
    </SectionCard>
  );
}
