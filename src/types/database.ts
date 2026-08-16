export const CV_LOCALES = ["pt", "en", "es", "fr", "de"] as const;

export type CvLocale = (typeof CV_LOCALES)[number];

export function isCvLocale(value: unknown): value is CvLocale {
  return (
    typeof value === "string" && CV_LOCALES.includes(value as CvLocale)
  );
}

export interface ProfileData {
  fullName: string;
  headline: string;
  photoUrl: string;
  location: string;
  email: string;
  phone: string;
  website: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  current?: boolean;
  description?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description?: string;
  url?: string;
  tech?: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  startDate?: string;
  endDate?: string;
  current?: boolean;
  description?: string;
}

export interface CustomEntry {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
}

export interface CustomSection {
  id: string;
  title: string;
  entries: CustomEntry[];
}

export interface LanguageItem {
  id: string;
  name: string;
  /** ISO 639-1 code, used for future translation of the display name. */
  code?: string;
  level?: string;
}

export const SECTION_KEYS = [
  "about",
  "languages",
  "experience",
  "skills",
  "projects",
  "education",
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];

export type SectionOrderEntry = SectionKey | "identity" | { custom: string };

export function entryId(entry: SectionOrderEntry): string {
  return typeof entry === "string" ? entry : entry.custom;
}

export type SectionSide = "left" | "right";

export const PDF_TEMPLATES = [
  "classic",
  "modern",
  "minimal",
  "executive",
  "editorial",
  "boxed",
  "compact-grid",
  "timeline",
  "studio-rail",
  "sidebar",
] as const;

export type PdfTemplate = (typeof PDF_TEMPLATES)[number];

export type PdfTemplateLayout =
  | "single-column"
  | "compact-pairs"
  | "metadata-content"
  | "intro-rail"
  | "sidebar-30-70";

export type PdfAtsRisk = "low" | "moderate" | "higher";

export interface PdfTemplateMetadata {
  id: PdfTemplate;
  name: string;
  description: string;
  swatch: string;
  layout: PdfTemplateLayout;
  ats: {
    risk: PdfAtsRisk;
    label: string;
    notice: string;
  };
}

export const PDF_TEMPLATE_OPTIONS: readonly PdfTemplateMetadata[] = [
  { id: "classic", name: "Classic", description: "Structured blue-grey clarity", swatch: "bg-slate-500", layout: "single-column", ats: { risk: "low", label: "ATS safer", notice: "Single-column structure keeps reading order straightforward for most ATS parsers." } },
  { id: "modern", name: "Modern", description: "Bold cobalt geometry", swatch: "bg-blue-700", layout: "single-column", ats: { risk: "low", label: "ATS safer", notice: "Decorative geometry does not interrupt the single-column text flow." } },
  { id: "minimal", name: "Minimal", description: "Quiet, spacious monochrome", swatch: "bg-stone-700", layout: "single-column", ats: { risk: "low", label: "ATS safer", notice: "A restrained single-column hierarchy is friendly to most ATS parsers." } },
  { id: "executive", name: "Executive", description: "Formal navy and muted gold", swatch: "bg-[#17324d]", layout: "single-column", ats: { risk: "low", label: "ATS safer", notice: "The formal header retains a linear, selectable document structure." } },
  { id: "editorial", name: "Editorial", description: "Serif-led burgundy layout", swatch: "bg-[#7a263a]", layout: "single-column", ats: { risk: "low", label: "ATS conscious", notice: "Editorial styling is applied over a conventional single-column reading order." } },
  { id: "boxed", name: "Boxed", description: "Teal cards and clear grouping", swatch: "bg-teal-700", layout: "single-column", ats: { risk: "low", label: "ATS safer", notice: "Section boxes preserve a simple top-to-bottom content sequence." } },
  { id: "compact-grid", name: "Compact Grid", description: "Petrol-blue full-width layout with compact pairs", swatch: "bg-[#176b73]", layout: "compact-pairs", ats: { risk: "low", label: "ATS conscious", notice: "Only short contacts, skills, and languages use compact pairs; substantive sections remain full width." } },
  { id: "timeline", name: "Timeline", description: "Terracotta and graphite metadata timeline", swatch: "bg-[#b45f45]", layout: "metadata-content", ats: { risk: "moderate", label: "Visual", notice: "Metadata and content use adjacent columns, which some ATS parsers may read out of sequence." } },
  { id: "studio-rail", name: "Studio Rail", description: "Purple and indigo introductory rail", swatch: "bg-[#653b8f]", layout: "intro-rail", ats: { risk: "moderate", label: "Visual", notice: "The short introductory rail may be interpreted before or after About by some ATS parsers." } },
  { id: "sidebar", name: "Sidebar", description: "Navy and sage 30/70 professional layout", swatch: "bg-[#17324d]", layout: "sidebar-30-70", ats: { risk: "higher", label: "higher ATS risk", notice: "The 30/70 sidebar creates parallel reading paths that may be interpreted in different orders across ATS parsers." } },
];

export const PDF_TEMPLATE_METADATA: Readonly<Record<PdfTemplate, PdfTemplateMetadata>> =
  Object.fromEntries(PDF_TEMPLATE_OPTIONS.map((template) => [template.id, template])) as Record<
    PdfTemplate,
    PdfTemplateMetadata
  >;

export type PdfTextSize = number;

export const PDF_PALETTES = [
  "original",
  "ocean",
  "forest",
  "plum",
  "ember",
  "custom",
] as const;

export type PdfPalette = (typeof PDF_PALETTES)[number];

export interface PdfPaletteMetadata {
  id: PdfPalette;
  name: string;
  description: string;
  swatches: readonly [string, string, string];
}

export const PDF_PALETTE_OPTIONS: readonly PdfPaletteMetadata[] = [
  { id: "original", name: "Original", description: "Template colours", swatches: ["#17324d", "#587184", "#edf1ec"] },
  { id: "ocean", name: "Ocean", description: "Deep blue", swatches: ["#12345b", "#1976a3", "#e8f4f8"] },
  { id: "forest", name: "Forest", description: "Natural green", swatches: ["#173f35", "#2f7d62", "#eaf4ef"] },
  { id: "plum", name: "Plum", description: "Rich violet", swatches: ["#3f244b", "#824c8f", "#f4edf6"] },
  { id: "ember", name: "Ember", description: "Warm rust", swatches: ["#4b2922", "#b45132", "#faeee8"] },
  { id: "custom", name: "Custom", description: "Choose an accent", swatches: ["#17212b", "#587184", "#f1f5f7"] },
];

export const DEFAULT_PDF_CUSTOM_ACCENT = "#587184";

export function isPdfTemplate(value: unknown): value is PdfTemplate {
  return PDF_TEMPLATES.includes(value as PdfTemplate);
}

export function isPdfPalette(value: unknown): value is PdfPalette {
  return PDF_PALETTES.includes(value as PdfPalette);
}

export function isPdfHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9A-Fa-f]{6}$/.test(value);
}

export interface PdfSettings {
  template: PdfTemplate;
  palette: PdfPalette;
  customAccent: string;
  textSize: PdfTextSize;
  includePhoto: boolean;
  showLinks: boolean;
}

export const defaultPdfSettings: PdfSettings = {
  template: "classic",
  palette: "original",
  customAccent: DEFAULT_PDF_CUSTOM_ACCENT,
  textSize: 9.5,
  includePhoto: false,
  showLinks: false,
};

export interface StoredPdfSettings {
  template?: unknown;
  palette?: unknown;
  customAccent?: unknown;
  textSize?: unknown;
  includePhoto?: unknown;
  showLinks?: unknown;
}

function normalizePdfTextSize(value: unknown): number {
  const legacySizes: Record<string, number> = {
    small: 8.5,
    standard: 9.5,
    large: 10.5,
  };
  const numeric =
    typeof value === "string" && value in legacySizes
      ? legacySizes[value]
      : value;
  if (typeof numeric !== "number" || !Number.isFinite(numeric)) {
    return defaultPdfSettings.textSize;
  }
  return Math.round(Math.min(10.5, Math.max(8.5, numeric)) * 10) / 10;
}

export function normalizePdfSettings(
  settings?: StoredPdfSettings | null
): PdfSettings {
  return {
    template: isPdfTemplate(settings?.template)
      ? settings.template
      : defaultPdfSettings.template,
    palette: isPdfPalette(settings?.palette)
      ? settings.palette
      : defaultPdfSettings.palette,
    customAccent: isPdfHexColor(settings?.customAccent)
      ? settings.customAccent.toUpperCase()
      : defaultPdfSettings.customAccent,
    textSize: normalizePdfTextSize(settings?.textSize),
    includePhoto:
      typeof settings?.includePhoto === "boolean"
        ? settings.includePhoto
        : defaultPdfSettings.includePhoto,
    showLinks:
      typeof settings?.showLinks === "boolean"
        ? settings.showLinks
        : defaultPdfSettings.showLinks,
  };
}

export function defaultSectionSide(id: string): SectionSide {
  return id === "identity" || id === "about" || id === "skills"
    ? "left"
    : "right";
}

export function normalizeSectionLayout(
  layout?: Record<string, SectionSide> | null,
  customIds: string[] = []
): Record<string, SectionSide> {
  const result: Record<string, SectionSide> = {};
  if (!layout) return result;
  for (const [id, value] of Object.entries(layout)) {
    if (id === "identity") continue; // the identity card is always pinned to the left
    if (value !== "left" && value !== "right") continue;
    if (
      id === "identity" ||
      SECTION_KEYS.includes(id as SectionKey) ||
      customIds.includes(id)
    ) {
      result[id] = value;
    }
  }
  return result;
}

export const DEFAULT_SECTION_ORDER: SectionKey[] = [...SECTION_KEYS];

export function normalizeSectionOrder(
  order?: SectionOrderEntry[] | null,
  customIds: string[] = []
): SectionOrderEntry[] {
  const seen = new Set<string>();
  const result: SectionOrderEntry[] = [];
  for (const entry of order ?? []) {
    if (typeof entry === "string") {
      if (
        (entry === "identity" ||
          SECTION_KEYS.includes(entry as SectionKey)) &&
        !seen.has(entry)
      ) {
        seen.add(entry);
        result.push(entry);
      }
    } else if (customIds.includes(entry.custom) && !seen.has(entry.custom)) {
      seen.add(entry.custom);
      result.push(entry);
    }
  }
  // The identity card is always pinned to the top of the order.
  const identityIndex = result.indexOf("identity");
  if (identityIndex > 0) {
    result.splice(identityIndex, 1);
    result.unshift("identity");
  } else if (identityIndex === -1) {
    result.unshift("identity");
  }
  for (const key of SECTION_KEYS) {
    if (!seen.has(key)) {
      result.push(key);
    }
  }
  return result;
}

export function mergeCvData(raw?: Partial<CvData> | null): CvData {
  const customSections = raw?.customSections ?? defaultCvData.customSections;
  const customIds = customSections.map((s) => s.id);
  return {
    ...defaultCvData,
    ...raw,
    profile: { ...defaultCvData.profile, ...(raw?.profile ?? {}) },
    customSections,
    sectionOrder: normalizeSectionOrder(raw?.sectionOrder, customIds),
    sectionLayout: normalizeSectionLayout(raw?.sectionLayout, customIds),
    pdfSettings: normalizePdfSettings(raw?.pdfSettings),
    viewMode: raw?.viewMode === "one" ? "one" : "two",
  };
}

export interface CvData {
  profile: ProfileData;
  about: string;
  experience: ExperienceItem[];
  skills: string[];
  projects: ProjectItem[];
  education: EducationItem[];
  languages: LanguageItem[];
  customSections: CustomSection[];
  sectionOrder: SectionOrderEntry[];
  /** Which column each section id renders in. Absent ids use defaultSectionSide. */
  sectionLayout: Record<string, SectionSide>;
  pdfSettings: PdfSettings;
  /** Layout mode for the public page: "two" columns (default) or "one" column. */
  viewMode?: "one" | "two";
}

export interface Profile {
  id: string;
  username: string;
  full_name?: string;
  accent_color: string;
  cv_locale: CvLocale;
  cv_data: CvData;
  updated_at: string;
  /** Whether the account has an active Pro license. */
  is_pro?: boolean;
  /** End of the Pro license; null/absent means a lifetime license. */
  pro_expires_at?: string | null;
}

export const defaultCvData: CvData = {
  profile: {
    fullName: "",
    headline: "",
    photoUrl: "",
    location: "",
    email: "",
    phone: "",
    website: "",
  },
  about: "",
  experience: [],
  skills: [],
  projects: [],
  education: [],
  languages: [],
  customSections: [],
  sectionOrder: DEFAULT_SECTION_ORDER,
  sectionLayout: {},
  pdfSettings: defaultPdfSettings,
  viewMode: "two",
};
