"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";

interface University {
  name: string;
  country: string;
}

interface InstitutionInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function InstitutionInput({ value, onChange }: InstitutionInputProps) {
  const t = useTranslations("Editor");
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<University[]>([]);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Keep the local text in sync with external changes (e.g. reset).
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Close the dropdown when clicking outside.
  useEffect(() => {
    function onDocumentClick(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocumentClick);
    return () => document.removeEventListener("mousedown", onDocumentClick);
  }, []);

  // Query the same-origin API so the external dataset remains behind the CSP.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setOpen(false);
      setLoading(false);
      setFailed(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    setOpen(true);

    fetch(`/api/institutions?q=${encodeURIComponent(q)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to load universities.");
        return response.json() as Promise<{ institutions: University[] }>;
      })
      .then(({ institutions }) => {
        setSuggestions(institutions);
        setHighlighted(-1);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setFailed(true);
        setSuggestions([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [query]);

  function select(university: University) {
    onChange(university.name);
    setOpen(false);
    setHighlighted(-1);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (suggestions.length === 0) return;
      setHighlighted((prev) =>
        prev >= suggestions.length - 1 ? 0 : prev + 1
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (suggestions.length === 0) return;
      setHighlighted((prev) =>
        prev <= 0 ? suggestions.length - 1 : prev - 1
      );
    } else if (event.key === "Enter") {
      if (open && highlighted >= 0 && suggestions[highlighted]) {
        event.preventDefault();
        select(suggestions[highlighted]);
      } else {
        setOpen(false);
      }
    } else if (event.key === "Escape") {
      setOpen(false);
      setHighlighted(-1);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <Input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(e.target.value);
        }}
        onFocus={() => {
          if (suggestions.length > 0) setOpen(true);
        }}
        onKeyDown={onKeyDown}
        placeholder={t("institutions.placeholder")}
        autoComplete="off"
      />
      {open && (
        <div className="absolute left-0 right-0 z-20 mt-1 max-h-64 overflow-y-auto rounded-md border border-stone-100 bg-white py-1 shadow-lg dark:border-stone-800 dark:bg-stone-900">
          {loading ? (
            <p className="px-3 py-2 text-sm text-stone-400 dark:text-stone-500">
              {t("institutions.loading")}
            </p>
          ) : failed ? (
            <p className="px-3 py-2 text-sm text-red-600 dark:text-red-400">
              {t("institutions.loadError")}
            </p>
          ) : suggestions.length === 0 ? (
            <p className="px-3 py-2 text-sm text-stone-400 dark:text-stone-500">
              {t("institutions.empty")}
            </p>
          ) : (
            suggestions.map((university, index) => (
              <button
                key={`${university.name}-${university.country}`}
                type="button"
                onMouseEnter={() => setHighlighted(index)}
                onClick={() => select(university)}
                className={`flex w-full items-center justify-between gap-3 px-3 py-1.5 text-left text-sm transition-colors ${
                  highlighted === index
                    ? "bg-stone-100 text-stone-900 dark:bg-stone-800 dark:text-stone-100"
                    : "text-stone-700 dark:text-stone-300"
                }`}
              >
                <span className="truncate">{university.name}</span>
                <span className="shrink-0 text-xs text-stone-400 dark:text-stone-500">
                  {university.country}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
