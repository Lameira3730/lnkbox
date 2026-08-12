/**
 * Parses a partial date — "2024", "2024-01", "2024-01-15" — into a comparable
 * number (YYYYMM). Missing month/day are treated as January, so any format can
 * be compared against any other. Returns null for empty or unparseable input.
 */
export function partialDateToNumber(value?: string | null): number | null {
  if (!value) return null;
  const match = /^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?/.exec(value.trim());
  if (!match) return null;
  return Number(match[1]) * 100 + Number(match[2] ?? 1);
}

/**
 * Formats a partial date into a human label: "2024-06" -> "June 2024",
 * "2024" -> "2024". Returns null for empty or unparseable input.
 */
export function formatDateLabel(value?: string | null): string | null {
  if (!value) return null;
  const match = /^(\d{4})(?:-(\d{1,2}))?/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = match[2] ? Number(match[2]) : null;
  if (month) {
    const label = new Date(year, month - 1, 1).toLocaleString("en-US", {
      month: "long",
      timeZone: "UTC",
    });
    return `${label} ${year}`;
  }
  return String(year);
}
