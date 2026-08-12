"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/Input";

interface University {
  name: string;
  country: string;
}

const UNIVERSITIES_URL =
  "https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json";

// Institutions missing from the dataset (notably Portuguese ones).
const EXTRA_UNIVERSITIES: University[] = [
  { name: "Instituto Superior Técnico", country: "Portugal" },
  { name: "IST", country: "Portugal" },
  { name: "Instituto Superior de Engenharia de Lisboa", country: "Portugal" },
  { name: "ISEL", country: "Portugal" },
  { name: "Universidade Europeia", country: "Portugal" },
  { name: "Academia Militar", country: "Portugal" },
  { name: "Instituto Politécnico de Viseu", country: "Portugal" },
  {
    name: "Instituto Superior de Ciências da Saúde Egas Moniz",
    country: "Portugal",
  },
];

// Strip diacritics so "técnico" matches "tecnico" and vice versa.
function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

let universitiesCache: University[] | null = null;

async function loadUniversities(): Promise<University[]> {
  if (universitiesCache) return universitiesCache;
  const res = await fetch(UNIVERSITIES_URL);
  if (!res.ok) throw new Error("Failed to load universities.");
  const data = (await res.json()) as University[];
  universitiesCache = [...data, ...EXTRA_UNIVERSITIES];
  return universitiesCache;
}

// 0 = starts with the query, 1 = starts a word, 2 = anywhere.
function matchRank(name: string, q: string): number {
  if (name.startsWith(q)) return 0;
  if (name.split(/[\s-]+/).some((word) => word.startsWith(q))) return 1;
  return 2;
}

interface InstitutionInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function InstitutionInput({ value, onChange }: InstitutionInputProps) {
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

  // Load the dataset once and filter suggestions for the current query.
  useEffect(() => {
    const q = normalize(query.trim());
    if (q.length < 2) {
      setSuggestions([]);
      setOpen(false);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    loadUniversities()
      .then((all) => {
        if (cancelled) return;
        const matched = all
          .map((university) => ({
            university,
            name: normalize(university.name),
          }))
          .filter(({ name }) => name.includes(q))
          .sort((a, b) => {
            const aRank = matchRank(a.name, q);
            const bRank = matchRank(b.name, q);
            if (aRank !== bRank) return aRank - bRank;
            return a.name.localeCompare(b.name);
          })
          .slice(0, 12)
          .map(({ university }) => university);
        setSuggestions(matched);
        setOpen(true);
        setHighlighted(-1);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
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
        placeholder="University of Lisbon"
        autoComplete="off"
      />
      {open && (
        <div className="absolute left-0 right-0 z-20 mt-1 max-h-64 overflow-y-auto rounded-md border border-stone-200 bg-white py-1 dark:border-stone-700 dark:bg-stone-900">
          {loading ? (
            <p className="px-3 py-2 text-sm text-stone-400 dark:text-stone-500">
              Loading universities…
            </p>
          ) : failed ? (
            <p className="px-3 py-2 text-sm text-red-600 dark:text-red-400">
              Could not load universities. Check your connection.
            </p>
          ) : suggestions.length === 0 ? (
            <p className="px-3 py-2 text-sm text-stone-400 dark:text-stone-500">
              No universities found.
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
