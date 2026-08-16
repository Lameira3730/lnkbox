"use client";

import { useTranslations } from "next-intl";
import { useItemList, newId } from "../useItemList";
import { Field, ItemCard, AddButton } from "../ui";
import { SectionCard, type SectionControls } from "../SectionCard";
import { Input } from "@/components/ui/Input";
import {
  getLanguageDisplayName,
  LanguageSelect,
  resolveLanguageCode,
} from "./LanguageSelect";
import type { CvLocale, LanguageItem } from "@/types/database";

interface LanguagesSectionProps {
  items: LanguageItem[];
  cvLocale: CvLocale;
  onChange: (items: LanguageItem[]) => void;
  step?: number;
  cardControls?: SectionControls;
}

export function LanguagesSection({
  items,
  cvLocale,
  onChange,
  step,
  cardControls,
}: LanguagesSectionProps) {
  const t = useTranslations("Editor.sections.languages");
  const { items: list, add, update, remove, move } = useItemList(
    items,
    onChange
  );

  return (
    <SectionCard
      step={step}
      title={t("title")}
      description={t("description")}
      {...(cardControls ?? {})}
    >
      {list.map((item, index) => {
        const languageCode = resolveLanguageCode(item.code, item.name);
        const title = languageCode
          ? getLanguageDisplayName(languageCode, cvLocale)
          : item.name || t("newItem");

        return (
          <ItemCard
            key={item.id}
            title={title}
            index={index}
            total={list.length}
            onRemove={() => remove(item.id)}
            onMove={(direction) => move(item.id, direction)}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={t("language")}>
                <LanguageSelect
                  value={item.name}
                  code={item.code}
                  locale={cvLocale}
                  onChange={(name, code) => update(item.id, { name, code })}
                />
              </Field>
              <Field label={t("level")}>
                <Input
                  value={item.level ?? ""}
                  onChange={(e) => update(item.id, { level: e.target.value })}
                  placeholder={t("levelPlaceholder")}
                />
              </Field>
            </div>
          </ItemCard>
        );
      })}
      <AddButton onClick={() => add({ id: newId(), name: "" })}>
        {t("add")}
      </AddButton>
    </SectionCard>
  );
}
