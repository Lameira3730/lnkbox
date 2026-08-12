"use client";

import { useItemList, newId } from "../useItemList";
import { Field, ItemCard, AddButton } from "../ui";
import { SectionCard, type SectionControls } from "../SectionCard";
import { Input } from "@/components/ui/Input";
import { LanguageSelect } from "./LanguageSelect";
import type { LanguageItem } from "@/types/database";

interface LanguagesSectionProps {
  items: LanguageItem[];
  onChange: (items: LanguageItem[]) => void;
  step?: number;
  cardControls?: SectionControls;
}

export function LanguagesSection({
  items,
  onChange,
  step,
  cardControls,
}: LanguagesSectionProps) {
  const { items: list, add, update, remove, move } = useItemList(
    items,
    onChange
  );

  return (
    <SectionCard
      step={step}
      title="Languages"
      description="Languages you speak."
      {...(cardControls ?? {})}
    >
      {list.map((item, index) => (
        <ItemCard
          key={item.id}
          title={item.name || "New language"}
          index={index}
          total={list.length}
          onRemove={() => remove(item.id)}
          onMove={(direction) => move(item.id, direction)}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Language">
              <LanguageSelect
                value={item.name}
                onChange={(name, code) => update(item.id, { name, code })}
              />
            </Field>
            <Field label="Level">
              <Input
                value={item.level ?? ""}
                onChange={(e) => update(item.id, { level: e.target.value })}
                placeholder="Native / Fluent / B2"
              />
            </Field>
          </div>
        </ItemCard>
      ))}
      <AddButton onClick={() => add({ id: newId(), name: "" })}>
        Add language
      </AddButton>
    </SectionCard>
  );
}
