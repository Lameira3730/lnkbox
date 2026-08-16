"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { parsePartialDate } from "@/lib/date";
import { Input } from "@/components/ui/Input";

type DateMode = "year" | "exact";

interface PartialDateInputProps {
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  id?: string;
}

export function PartialDateInput({
  value = "",
  onChange,
  disabled = false,
  id,
}: PartialDateInputProps) {
  const t = useTranslations("Editor");
  const parsed = parsePartialDate(value);
  const [mode, setMode] = useState<DateMode>(
    parsed?.precision === "day" ? "exact" : "year"
  );

  useEffect(() => {
    if (parsed?.precision === "day") setMode("exact");
    if (parsed?.precision === "year" || parsed?.precision === "month") {
      setMode("year");
    }
  }, [parsed?.precision, value]);

  const changeMode = (nextMode: DateMode) => {
    setMode(nextMode);
    if (nextMode === "year") {
      onChange(parsed ? String(parsed.year).padStart(4, "0") : "");
      return;
    }

    if (parsed?.precision === "month") {
      onChange(`${parsed.value}-01`);
    } else if (parsed?.precision === "year") {
      onChange(`${parsed.value}-01-01`);
    }
  };

  const yearValue = parsed
    ? String(parsed.year).padStart(4, "0")
    : /^\d{0,4}$/.test(value)
      ? value
      : "";

  return (
    <div className="flex gap-2">
      <select
        id={id ? `${id}-precision` : undefined}
        aria-label={t("date.precision")}
        value={mode}
        disabled={disabled}
        onChange={(event) => changeMode(event.target.value as DateMode)}
        className="rounded-md border border-stone-200 bg-white px-2 py-2 text-sm text-stone-900 focus:border-stone-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
      >
        <option value="year">{t("date.year")}</option>
        <option value="exact">{t("date.exactDate")}</option>
      </select>
      {mode === "year" ? (
        <Input
          id={id}
          type="text"
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength={4}
          placeholder={t("date.yearPlaceholder")}
          aria-label={t("date.yearAria")}
          value={yearValue}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, 4))}
        />
      ) : (
        <Input
          id={id}
          type="date"
          aria-label={t("date.exactDateAria")}
          value={parsed?.precision === "day" ? parsed.value : ""}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}
