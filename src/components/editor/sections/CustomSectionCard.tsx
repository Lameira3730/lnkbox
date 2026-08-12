"use client";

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
  const { items: entries, add, update, remove, move } = useItemList(
    section.entries,
    (entries) => onChange({ ...section, entries })
  );

  return (
    <SectionCard
      step={step}
      title={section.title || "Custom section"}
      description="A custom section with its own entries."
      {...(cardControls ?? {})}
      onRemove={onRemove}
    >
      <Field label="Section title">
        <Input
          value={section.title}
          onChange={(e) => onChange({ ...section, title: e.target.value })}
          placeholder="Languages"
        />
      </Field>

      {entries.map((entry, index) => (
        <ItemCard
          key={entry.id}
          title={entry.title || "New entry"}
          index={index}
          total={entries.length}
          onRemove={() => remove(entry.id)}
          onMove={(direction) => move(entry.id, direction)}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Title">
              <Input
                value={entry.title}
                onChange={(e) => update(entry.id, { title: e.target.value })}
                placeholder="Portuguese"
              />
            </Field>
            <Field label="Subtitle">
              <Input
                value={entry.subtitle ?? ""}
                onChange={(e) => update(entry.id, { subtitle: e.target.value })}
                placeholder="Native"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Description">
                <Textarea
                  value={entry.description ?? ""}
                  onChange={(e) =>
                    update(entry.id, { description: e.target.value })
                  }
                  rows={3}
                  placeholder="Optional details..."
                />
              </Field>
            </div>
          </div>
        </ItemCard>
      ))}

      <AddButton onClick={() => add({ id: newId(), title: "" })}>
        Add entry
      </AddButton>
    </SectionCard>
  );
}
