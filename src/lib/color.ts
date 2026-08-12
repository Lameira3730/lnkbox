/**
 * Picks a readable text color (white or dark stone) for the given background
 * hex color. The accent color is user-chosen and can be light, in which case
 * white text would be unreadable — this follows the WCAG relative-luminance
 * contrast threshold to decide which one to use.
 */
export function contrastTextColor(hex: string): string {
  const normalized = hex.replace("#", "").trim();
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((c) => c + c)
          .join("")
      : normalized.padEnd(6, "0");
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const linearize = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const luminance =
    0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
  // WCAG: white text is readable on backgrounds with luminance below ~0.179.
  return luminance > 0.179 ? "#1c1917" : "#ffffff";
}
