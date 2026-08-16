"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";
import { CV_LOCALES, type CvLocale } from "@/types/database";

export interface LanguageOption {
  code: string;
  name: string;
}

const DISPLAY_LOCALES: Record<CvLocale, string> = {
  pt: "pt-PT",
  en: "en",
  es: "es",
  fr: "fr",
  de: "de",
};

export const LANGUAGE_CODES = [
  "af", "sq", "am", "ar", "hy", "az", "eu", "be", "bn", "bs", "bg",
  "ca", "zh", "hr", "cs", "da", "nl", "en", "et", "fi", "fr", "ka",
  "de", "el", "gu", "he", "hi", "hu", "is", "id", "ga", "it", "ja",
  "kn", "kk", "ko", "lv", "lt", "mk", "ms", "ml", "mt", "mr", "mn",
  "ne", "no", "fa", "pl", "pt", "pa", "ro", "ru", "sr", "sk", "sl",
  "es", "sw", "sv", "ta", "te", "th", "tr", "uk", "ur", "vi", "cy",
] as const;

export function getLanguageDisplayName(
  code: string,
  locale: CvLocale
): string {
  try {
    const name =
      new Intl.DisplayNames([DISPLAY_LOCALES[locale]], {
        type: "language",
      }).of(code) ?? code.toUpperCase();
    return name.charAt(0).toLocaleUpperCase() + name.slice(1);
  } catch {
    return code.toUpperCase();
  }
}

export function resolveLanguageCode(
  code: string | undefined,
  name: string
): string | undefined {
  const normalizedCode = code?.toLowerCase();
  if (
    normalizedCode &&
    LANGUAGE_CODES.includes(normalizedCode as (typeof LANGUAGE_CODES)[number])
  ) {
    return normalizedCode;
  }

  const normalizedName = name.trim().toLocaleLowerCase();
  return LANGUAGE_CODES.find((candidate) =>
    CV_LOCALES.some(
      (locale) =>
        getLanguageDisplayName(candidate, locale).toLocaleLowerCase() ===
        normalizedName
    )
  );
}

interface LanguageSelectProps {
  value: string;
  code?: string;
  locale: CvLocale;
  onChange: (name: string, code?: string) => void;
}

export function LanguageSelect({
  value,
  code,
  locale,
  onChange,
}: LanguageSelectProps) {
  const t = useTranslations("Editor");
  const selectedCode = useMemo(
    () => resolveLanguageCode(code, value),
    [code, value]
  );
  const selectedName = selectedCode
    ? getLanguageDisplayName(selectedCode, locale)
    : value;
  const [query, setQuery] = useState(selectedName);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  const languages = useMemo(
    () =>
      LANGUAGE_CODES.map((languageCode) => ({
        code: languageCode,
        name: getLanguageDisplayName(languageCode, locale),
      })),
    [locale]
  );

  const matches = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    if (!normalizedQuery) return languages;
    return languages.filter(
      (language) =>
        language.name.toLocaleLowerCase().includes(normalizedQuery) ||
        language.code.includes(normalizedQuery)
    );
  }, [languages, query]);

  useEffect(() => {
    setQuery(selectedName);
  }, [selectedName]);

  function commit(language: LanguageOption) {
    setQuery(language.name);
    setOpen(false);
    onChange(language.name, language.code);
  }

  function handleBlur() {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const exact = languages.find(
      (language) =>
        language.name.toLocaleLowerCase() === normalizedQuery ||
        language.code === normalizedQuery
    );
    if (exact) {
      if (exact.code !== selectedCode || exact.name !== value) commit(exact);
      else setQuery(exact.name);
    } else {
      setQuery(selectedName);
    }
    setOpen(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!open) {
      if (event.key === "Enter" || event.key === "ArrowDown") {
        event.preventDefault();
        setOpen(true);
        setHighlighted(0);
      }
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlighted((current) => Math.min(current + 1, matches.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlighted((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const language = matches[highlighted];
      if (language) commit(language);
    } else if (event.key === "Escape") {
      setOpen(false);
      setQuery(selectedName);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <Input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
          setHighlighted(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={t("languageSelect.searchPlaceholder")}
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
      />
      {open && matches.length > 0 && (
        <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-md border border-stone-100 bg-white py-1 shadow-lg dark:border-stone-800 dark:bg-stone-900">
          {matches.map((language, index) => {
            const isHighlighted = index === highlighted;
            const isSelected = selectedCode === language.code;
            return (
              <li key={language.code}>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => commit(language)}
                  onMouseEnter={() => setHighlighted(index)}
                  className={`flex w-full items-center justify-between gap-3 px-3 py-1.5 text-left text-sm transition-colors ${
                    isHighlighted
                      ? "bg-stone-100 dark:bg-stone-800"
                      : "bg-transparent"
                  } ${isSelected ? "font-medium" : ""} ${
                    isSelected
                      ? "text-stone-900 dark:text-stone-100"
                      : "text-stone-700 dark:text-stone-300"
                  }`}
                >
                  <span className="truncate">{language.name}</span>
                  <span className="shrink-0 font-mono text-[10px] uppercase text-stone-400 dark:text-stone-500">
                    {language.code}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
