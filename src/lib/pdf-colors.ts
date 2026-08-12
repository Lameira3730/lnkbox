import {
  PDF_PALETTE_OPTIONS,
  type PdfSettings,
  type PdfTemplate,
} from "@/types/database";

export interface PdfColorTokens {
  ink: string;
  muted: string;
  accent: string;
  pale: string;
  onAccent: string;
  accentSoft: string;
  secondary: string;
  border: string;
}

const originalColors: Record<PdfTemplate, Pick<PdfColorTokens, "ink" | "muted" | "accent" | "pale">> = {
  classic: { ink: "#17212b", muted: "#52606d", accent: "#587184", pale: "#f1f5f7" },
  modern: { ink: "#101828", muted: "#475467", accent: "#175cd3", pale: "#eff4ff" },
  minimal: { ink: "#171717", muted: "#666666", accent: "#292929", pale: "#ffffff" },
  executive: { ink: "#14273d", muted: "#566372", accent: "#14273d", pale: "#f5f1e8" },
  editorial: { ink: "#251b1d", muted: "#685b5e", accent: "#7a263a", pale: "#fbf7f5" },
  boxed: { ink: "#153b3c", muted: "#557071", accent: "#167b78", pale: "#eef7f6" },
  "compact-grid": { ink: "#15383b", muted: "#527277", accent: "#176b73", pale: "#e8f4f3" },
  timeline: { ink: "#34383d", muted: "#687078", accent: "#b45f45", pale: "#f8eee9" },
  "studio-rail": { ink: "#29234a", muted: "#6b6481", accent: "#653b8f", pale: "#f2effa" },
  sidebar: { ink: "#17324d", muted: "#657486", accent: "#17324d", pale: "#edf1ec" },
};

const originalComplements: Record<PdfTemplate, Pick<PdfColorTokens, "accentSoft" | "secondary" | "border">> = {
  classic: { accentSoft: "#dbe5ed", secondary: "#405e78", border: "#b8c8d3" },
  modern: { accentSoft: "#84adff", secondary: "#123f91", border: "#b8cdf5" },
  minimal: { accentSoft: "#bbbbbb", secondary: "#171717", border: "#bbbbbb" },
  executive: { accentSoft: "#d8c79f", secondary: "#a8874a", border: "#a8874a" },
  editorial: { accentSoft: "#e5cbd1", secondary: "#4d1825", border: "#d4aeb7" },
  boxed: { accentSoft: "#cce8e6", secondary: "#0f5553", border: "#b7d8d5" },
  "compact-grid": { accentSoft: "#d6efed", secondary: "#104c52", border: "#aad3cf" },
  timeline: { accentSoft: "#ebc9be", secondary: "#7d4230", border: "#d9b2a5" },
  "studio-rail": { accentSoft: "#d9c9e8", secondary: "#3730a3", border: "#d9c9e8" },
  sidebar: { accentSoft: "#dbe5ed", secondary: "#102438", border: "#a8bda7" },
};

function parseHex(hex: string): [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

function toHex(rgb: [number, number, number]): string {
  return `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, "0")).join("")}`;
}

function mix(first: string, second: string, secondWeight: number): string {
  const a = parseHex(first);
  const b = parseHex(second);
  return toHex(a.map((channel, index) => channel * (1 - secondWeight) + b[index] * secondWeight) as [number, number, number]);
}

function luminance(hex: string): number {
  const channels = parseHex(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(first: string, second: string): number {
  const lighter = Math.max(luminance(first), luminance(second));
  const darker = Math.min(luminance(first), luminance(second));
  return (lighter + 0.05) / (darker + 0.05);
}

function onAccent(accent: string): string {
  const dark = "#17212b";
  return contrast(accent, "#ffffff") >= contrast(accent, dark) ? "#ffffff" : dark;
}

export function resolvePdfColors(
  template: PdfTemplate,
  settings: Pick<PdfSettings, "palette" | "customAccent">
): PdfColorTokens {
  if (settings.palette === "original") {
    const colors = originalColors[template];
    return {
      ...colors,
      ...originalComplements[template],
      onAccent: onAccent(colors.accent),
    };
  }

  const accent = settings.palette === "custom"
    ? settings.customAccent.toLowerCase()
    : PDF_PALETTE_OPTIONS.find((palette) => palette.id === settings.palette)!.swatches[1];
  const ink = mix(accent, "#000000", 0.58);

  return {
    ink,
    muted: mix(ink, "#ffffff", 0.36),
    accent,
    pale: mix(accent, "#ffffff", 0.91),
    onAccent: onAccent(accent),
    accentSoft: mix(accent, "#ffffff", 0.68),
    secondary: mix(accent, "#000000", 0.28),
    border: mix(accent, "#ffffff", 0.62),
  };
}
