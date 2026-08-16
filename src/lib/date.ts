import { isCvLocale, type CvLocale } from "@/types/database";

const DATE_LOCALES: Record<CvLocale, string> = {
  pt: "pt-PT",
  en: "en",
  es: "es",
  fr: "fr",
  de: "de",
};

const PRESENT_LABELS: Record<CvLocale, string> = {
  pt: "Presente",
  en: "Present",
  es: "Actualidad",
  fr: "Présent",
  de: "Heute",
};

function normalizeCvLocale(locale: unknown): CvLocale {
  return isCvLocale(locale) ? locale : "pt";
}

export type PartialDatePrecision = "year" | "month" | "day";

export interface ParsedPartialDate {
  value: string;
  year: number;
  month: number | null;
  day: number | null;
  precision: PartialDatePrecision;
}

/** Parses YYYY, YYYY-M[M], or YYYY-M[M]-D[D] and returns a canonical value. */
export function parsePartialDate(
  value?: string | null
): ParsedPartialDate | null {
  if (!value) return null;
  const candidate = value.trim();
  const match = /^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/.exec(candidate);
  if (!match) return null;

  const year = Number(match[1]);
  const month = match[2] ? Number(match[2]) : null;
  const day = match[3] ? Number(match[3]) : null;
  if (year < 1 || year > 9999) return null;
  if (month !== null && (month < 1 || month > 12)) return null;
  if (day !== null) {
    if (month === null) return null;
    const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (day < 1 || day > daysInMonth[month - 1]) return null;
  }

  const canonicalValue = [
    String(year).padStart(4, "0"),
    ...(month === null ? [] : [String(month).padStart(2, "0")]),
    ...(day === null ? [] : [String(day).padStart(2, "0")]),
  ].join("-");

  return {
    value: canonicalValue,
    year,
    month,
    day,
    precision: day !== null ? "day" : month !== null ? "month" : "year",
  };
}

/** Returns a YYYYMMDD sort key, treating omitted month/day as January/the first. */
export function partialDateToNumber(value?: string | null): number | null {
  const parsed = parsePartialDate(value);
  if (!parsed) return null;
  return parsed.year * 10000 + (parsed.month ?? 1) * 100 + (parsed.day ?? 1);
}

/** Formats a valid partial date into a human-readable locale-aware label. */
export function formatDateLabel(
  value?: string | null,
  locale?: CvLocale | string
): string | null {
  const parsed = parsePartialDate(value);
  if (!parsed) return null;
  if (parsed.month === null) return String(parsed.year);

  const cvLocale = normalizeCvLocale(locale);
  const date = new Date(
    Date.UTC(parsed.year, parsed.month - 1, parsed.day ?? 1)
  );
  return new Intl.DateTimeFormat(DATE_LOCALES[cvLocale], {
    ...(parsed.day === null ? {} : { day: "numeric" as const }),
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateRange(
  start?: string | null,
  end?: string | null,
  current?: boolean,
  locale?: CvLocale | string
): string | null {
  const cvLocale = normalizeCvLocale(locale);
  const parts = [
    formatDateLabel(start, cvLocale),
    current ? PRESENT_LABELS[cvLocale] : formatDateLabel(end, cvLocale),
  ].filter((part): part is string => Boolean(part));
  return parts.length ? parts.join(" — ") : null;
}
