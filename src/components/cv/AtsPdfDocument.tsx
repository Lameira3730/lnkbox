import type { ReactNode } from "react";
import {
  Document,
  Image,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
  type DocumentProps,
} from "@react-pdf/renderer";
import type {
  CustomEntry,
  CvData,
  CvLocale,
  PdfSettings,
  PdfTemplate,
  SectionOrderEntry,
} from "@/types/database";
import { formatDateRange } from "@/lib/date";
import { getCvLabels, getCvLanguageName, type CvLabels } from "@/lib/cv-i18n";
import { resolvePdfColors } from "@/lib/pdf-colors";
import { PdfMarkdown } from "./PdfMarkdown";

interface AtsPdfDocumentProps {
  cv: CvData;
  username: string;
  settings: PdfSettings;
  cvLocale: CvLocale;
  photoSource?: string | null;
}

function createStyles(settings: PdfSettings) {
  const body = settings.textSize;
  const detail = Math.max(7.5, body - 0.75);
  const lineHeight = 1.32 + (body - 8.5) * 0.065;
  const base = {
    family: "Helvetica",
    bold: "Helvetica-Bold",
    italic: "Helvetica-Oblique",
    pagePadding: 42,
    sectionGap: 12,
    titleSize: body + 2.25,
  };
  const layout = (() => {
    switch (settings.template) {
      case "classic":
        return { ...base };
      case "modern":
        return { ...base, sectionGap: 14, titleSize: body + 3 };
      case "minimal":
        return { ...base, pagePadding: 50, sectionGap: 17, titleSize: body + 1.25 };
      case "executive":
        return { ...base, sectionGap: 13, titleSize: body + 2.5 };
      case "editorial":
        return { ...base, family: "Times-Roman", bold: "Times-Bold", italic: "Times-Italic", sectionGap: 14, titleSize: body + 3.25 };
      case "boxed":
        return { ...base, sectionGap: 10, titleSize: body + 2.1 };
      case "compact-grid":
        return { ...base, pagePadding: 34, sectionGap: 8, titleSize: body + 1.8 };
      case "timeline":
        return { ...base, sectionGap: 13, titleSize: body + 2.3 };
      case "studio-rail":
        return { ...base, family: "Times-Roman", bold: "Times-Bold", italic: "Times-Italic", pagePadding: 38, sectionGap: 13, titleSize: body + 3 };
      case "sidebar":
        return { ...base, pagePadding: 32, sectionGap: 11, titleSize: body + 2 };
    }
  })();
  const tokens = { ...layout, ...resolvePdfColors(settings.template, settings) };
  const classic = settings.template === "classic";
  const modern = settings.template === "modern";
  const minimal = settings.template === "minimal";
  const executive = settings.template === "executive";
  const editorial = settings.template === "editorial";
  const boxed = settings.template === "boxed";
  const compactGrid = settings.template === "compact-grid";
  const timeline = settings.template === "timeline";
  const studioRail = settings.template === "studio-rail";
  const sidebar = settings.template === "sidebar";
  const photoSize = minimal ? 92 : compactGrid || sidebar ? 88 : 96;
  const photoRight = executive ? tokens.pagePadding : boxed || compactGrid || sidebar ? 14 : 0;

  return StyleSheet.create({
    page: {
      paddingTop: executive ? 0 : tokens.pagePadding,
      paddingRight: tokens.pagePadding,
      paddingBottom: 42,
      paddingLeft: tokens.pagePadding,
      fontFamily: tokens.family,
      fontSize: body,
      lineHeight,
      color: tokens.ink,
    },
    identity: {
      position: "relative",
      paddingTop: executive ? 34 : boxed ? 18 : compactGrid || sidebar ? 16 : modern ? 8 : 0,
      paddingRight: settings.includePhoto ? photoSize + photoRight + 16 : modern ? 70 : compactGrid || sidebar ? 18 : 0,
      paddingBottom: executive ? 24 : boxed ? 18 : compactGrid || sidebar ? 16 : modern ? 20 : classic ? 14 : 17,
      paddingLeft: executive ? tokens.pagePadding : boxed ? 18 : compactGrid ? 16 : sidebar ? 18 : classic ? 14 : 0,
      marginRight: executive ? -tokens.pagePadding : compactGrid ? -tokens.pagePadding : 0,
      marginLeft: executive ? -tokens.pagePadding : compactGrid ? -tokens.pagePadding : 0,
      marginBottom: executive ? 12 : boxed ? 8 : compactGrid ? 10 : sidebar ? 12 : 5,
      backgroundColor: executive || compactGrid || sidebar ? tokens.accent : "#ffffff",
      borderWidth: boxed ? 1.5 : 0,
      borderColor: tokens.accent,
      borderLeftWidth: classic ? 4 : boxed ? 1.5 : 0,
      borderLeftColor: tokens.accent,
      borderBottomWidth: editorial || studioRail ? 2.5 : 0,
      borderBottomColor: tokens.accent,
    },
    identityWithPhoto: { flexDirection: "row", alignItems: "center" },
    identityText: { flexGrow: 1, flexShrink: 1, textAlign: "left" },
    photo: {
      position: "absolute",
      top: executive ? 24 : boxed || compactGrid || sidebar ? 14 : 0,
      right: photoRight,
      width: photoSize,
      height: photoSize,
      objectFit: "cover",
      borderRadius: minimal || sidebar ? photoSize / 2 : 0,
      borderWidth: executive || sidebar ? 2 : 0,
      borderColor: executive ? tokens.secondary : "#ffffff",
    },
    name: {
      fontFamily: tokens.bold,
      fontSize: modern ? body * 2.75 : editorial ? body * 2.55 : minimal ? body * 2.05 : body * 2.35,
      lineHeight: 1.04,
      letterSpacing: modern ? -0.4 : minimal ? 0.8 : editorial ? -0.2 : 0.1,
      color: executive || compactGrid || sidebar ? tokens.onAccent : tokens.ink,
    },
    headline: {
      fontFamily: editorial ? tokens.italic : tokens.family,
      fontSize: body + 1,
      marginTop: 5,
      color: executive || compactGrid || sidebar ? tokens.accentSoft : tokens.muted,
      textTransform: modern ? "uppercase" : "none",
      letterSpacing: modern ? 1 : 0,
    },
    contacts: { flexDirection: "row", flexWrap: "wrap", marginTop: 9 },
    contact: {
      width: compactGrid ? "50%" : "auto",
      paddingRight: compactGrid ? 8 : 0,
      fontSize: detail,
      marginRight: compactGrid ? 0 : 11,
      marginBottom: 2,
      color: executive || compactGrid ? tokens.onAccent : tokens.ink,
    },
    link: { color: executive || compactGrid ? tokens.onAccent : tokens.accent, textDecoration: "underline" },
    section: {
      marginTop: tokens.sectionGap,
      paddingTop: boxed ? 10 : compactGrid ? 7 : 0,
      paddingRight: boxed ? 11 : compactGrid ? 8 : 0,
      paddingBottom: boxed || compactGrid ? 7 : 0,
      paddingLeft: classic ? 9 : boxed ? 11 : compactGrid ? 8 : 0,
      backgroundColor: boxed ? "#f7fbfa" : compactGrid ? tokens.pale : "#ffffff",
      borderWidth: boxed ? 0.7 : compactGrid ? 0.5 : 0,
      borderColor: boxed || compactGrid ? tokens.border : tokens.accent,
      borderLeftWidth: classic ? 2.5 : boxed ? 0.7 : compactGrid ? 0.5 : 0,
      borderLeftColor: tokens.accent,
    },
    aboutSection: {
      marginTop: tokens.sectionGap,
      paddingTop: classic || boxed || compactGrid ? 9 : 0,
      paddingRight: classic || boxed || compactGrid ? 11 : 0,
      paddingBottom: classic || boxed || compactGrid ? 7 : 0,
      paddingLeft: classic || boxed || compactGrid ? 11 : 0,
      backgroundColor: classic || boxed || compactGrid ? tokens.pale : "#ffffff",
      borderWidth: boxed ? 0.7 : compactGrid ? 0.5 : 0,
      borderColor: boxed || compactGrid ? tokens.border : tokens.accent,
      borderLeftWidth: classic ? 0 : boxed ? 0.7 : compactGrid ? 0.5 : 0,
    },
    sectionTitle: {
      fontFamily: editorial ? "Helvetica-Bold" : tokens.bold,
      fontSize: tokens.titleSize,
      textTransform: minimal ? "none" : "uppercase",
      letterSpacing: minimal ? 0.5 : editorial || studioRail ? 1.6 : 1.2,
      color: executive ? tokens.secondary : tokens.accent,
      borderBottomWidth: executive ? 1.5 : editorial || studioRail ? 1.2 : 0,
      borderBottomColor: executive ? tokens.secondary : tokens.accent,
      paddingBottom: executive || editorial || studioRail ? 3 : 0,
      marginBottom: compactGrid ? 5 : minimal ? 9 : 7,
    },
    entry: { marginBottom: compactGrid ? 6 : minimal ? 12 : 9 },
    entryHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
    entryHeaderText: { flexGrow: 1, flexShrink: 1, paddingRight: 12 },
    entryTitle: { fontFamily: tokens.bold, fontSize: body + (modern ? 0.75 : 0.25) },
    subtitle: { fontSize: detail, color: tokens.muted, marginTop: 1 },
    dates: { fontSize: detail, color: tokens.muted, textAlign: "right" },
    metadata: { flexDirection: "row", flexWrap: "wrap", marginTop: 1, marginBottom: 2 },
    metadataItem: { fontSize: detail, color: tokens.muted, marginRight: 9 },
    paragraph: { marginBottom: 3 },
    markdownHeading: { fontFamily: tokens.bold, fontSize: body + 0.5, marginTop: 3, marginBottom: 2 },
    markdownSmallHeading: { fontSize: body },
    blockquote: { borderLeftWidth: 1.5, borderLeftColor: tokens.accent, paddingLeft: 7, marginBottom: 3, color: tokens.muted },
    list: { marginBottom: 3 },
    nestedList: { marginTop: 2, marginLeft: 12, marginBottom: 0 },
    listItem: { flexDirection: "row", alignItems: "flex-start" },
    marker: { width: 16, flexShrink: 0 },
    listText: { flexGrow: 1, flexShrink: 1 },
    strong: { fontFamily: tokens.bold },
    emphasis: { fontFamily: tokens.italic },
    code: { fontFamily: "Courier", fontSize: detail },
    codeBlock: { fontFamily: "Courier", fontSize: detail, marginBottom: 4, padding: 5, backgroundColor: tokens.pale },
    strikethrough: { textDecoration: "line-through" },
    table: { marginBottom: 4, borderTopWidth: 0.5, borderTopColor: tokens.accent },
    tableRow: { paddingVertical: 2, borderBottomWidth: 0.5, borderBottomColor: tokens.border },
    thematicBreak: { marginVertical: 5, borderTopWidth: 0.5, borderTopColor: tokens.accent },
    skillList: { flexDirection: "row", flexWrap: "wrap" },
    skill: { marginRight: 5, marginBottom: 2 },
    gridList: { flexDirection: "row", flexWrap: "wrap", marginRight: -6 },
    gridCell: { width: "50%", paddingRight: 6, marginBottom: 4 },
    extractedGrid: { flexDirection: "row", flexWrap: "wrap", marginTop: tokens.sectionGap, marginRight: -6, padding: 8, backgroundColor: tokens.pale, borderWidth: 0.5, borderColor: tokens.border },
    extractedCell: { width: "50%", paddingRight: 6, marginBottom: 6 },
    extractedTitle: { fontFamily: tokens.bold, fontSize: body + 0.5, marginBottom: 4, color: tokens.accent, textTransform: "uppercase", letterSpacing: 1 },
    timelineEntryRow: { flexDirection: "row", alignItems: "flex-start", marginBottom: 10 },
    timelineMeta: { width: "28%", paddingTop: 2, paddingRight: 12, borderRightWidth: 2, borderRightColor: tokens.accent },
    timelineContent: { width: "72%", paddingLeft: 14 },
    studioAboutRow: { flexDirection: "row", alignItems: "stretch", marginTop: tokens.sectionGap, backgroundColor: tokens.pale },
    studioIntroRail: { width: "28%", paddingTop: 12, paddingRight: 10, paddingBottom: 10, paddingLeft: 12, backgroundColor: tokens.accent, borderLeftWidth: 7, borderLeftColor: tokens.secondary },
    studioIntroRailOnly: { width: "100%" },
    studioIntroLabel: { fontFamily: "Helvetica-Bold", fontSize: 9, marginTop: 8, marginBottom: 3, letterSpacing: 1.2, color: tokens.onAccent },
    studioIntroText: { fontSize: detail, marginBottom: 3, color: tokens.onAccent },
    studioAboutContent: { width: "72%", paddingTop: 11, paddingRight: 12, paddingBottom: 9, paddingLeft: 14 },
    sidebarBodyRow: { flexDirection: "row", alignItems: "flex-start", marginTop: 8 },
    sidebarBodyLeft: { width: "30%", paddingTop: 8, paddingRight: 14, paddingBottom: 10, paddingLeft: 12, backgroundColor: tokens.pale },
    sidebarBodyRight: { width: "70%", paddingLeft: 18 },
    sidebarContact: { fontSize: detail, marginBottom: 5, color: tokens.ink },
    sidebarLink: { color: tokens.accent, textDecoration: "underline" },
    sidebarSection: { marginTop: 4 },
    sidebarSectionTitle: { fontFamily: tokens.bold, fontSize: body + 1, marginBottom: 7, paddingBottom: 3, color: tokens.accent, textTransform: "uppercase", letterSpacing: 1.1, borderBottomWidth: 1, borderBottomColor: tokens.border },
    sidebarEntryTitle: { fontFamily: tokens.bold, color: tokens.ink },
    sidebarEntry: { marginBottom: 6, color: tokens.ink },
    footer: { position: "absolute", bottom: 18, left: 42, right: 42, fontSize: 7.5, color: tokens.muted, textAlign: "center" },
    modernShape: { position: "absolute", top: 0, right: 0, width: 54, height: 16, backgroundColor: tokens.accent },
    modernShapeSmall: { position: "absolute", top: 21, right: 0, width: 31, height: 5, backgroundColor: tokens.accentSoft },
  });
}

function safeHttpUrl(value?: string, requireProtocol = false): string | null {
  const candidate = value?.trim();
  if (!candidate) return null;
  if (requireProtocol && !/^https?:\/\//i.test(candidate)) return null;
  try {
    const url = new URL(
      /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`
    );
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function displayUrl(value: string): string {
  return value.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function locationUrl(value: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(value)}`;
}

function emailUrl(value: string): string | null {
  const email = value.trim();
  return /^[^\s@]+@[^\s@]+$/.test(email) ? `mailto:${encodeURIComponent(email)}` : null;
}

function phoneUrl(value: string): string | null {
  const phone = value.replace(/[^\d+*#,;]/g, "");
  return /\d/.test(phone) ? `tel:${phone}` : null;
}

function EntryHeader({
  title,
  dates,
  styles,
}: {
  title: string;
  dates?: string | null;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.entryHeader} wrap={false}>
      <Text style={[styles.entryTitle, styles.entryHeaderText]}>{title}</Text>
      {dates ? <Text style={styles.dates}>{dates}</Text> : null}
    </View>
  );
}

function sectionKey(entry: SectionOrderEntry): string {
  return typeof entry === "string" ? entry : entry.custom;
}

function customEntryHasContent(entry: CustomEntry): boolean {
  return Boolean(entry.title.trim() || entry.subtitle?.trim() || entry.description?.trim());
}

function sectionTitle(cv: CvData, entry: SectionOrderEntry, labels: CvLabels): string {
  if (typeof entry !== "string") {
    return cv.customSections.find((section) => section.id === entry.custom)?.title.trim() || labels.customSection;
  }
  return entry === "identity" ? "" : labels.sections[entry];
}

function SectionContent({
  entry,
  cv,
  styles,
  showLinks,
  template,
  cvLocale,
  labels,
  hideTitle = false,
  bare = false,
}: {
  entry: SectionOrderEntry;
  cv: CvData;
  styles: ReturnType<typeof createStyles>;
  showLinks: boolean;
  template: PdfTemplate;
  cvLocale: CvLocale;
  labels: CvLabels;
  hideTitle?: boolean;
  bare?: boolean;
}) {
  const compactGrid = template === "compact-grid";
  const timeline = template === "timeline";
  let content: ReactNode;

  if (typeof entry !== "string") {
    const customSection = cv.customSections.find((item) => item.id === entry.custom);
    if (!customSection) return null;
    content = customSection.entries.filter(customEntryHasContent).map((item) => timeline ? (
      <View key={item.id} style={styles.timelineEntryRow}>
        <View style={styles.timelineMeta}>
          {item.subtitle?.trim() ? <Text style={styles.subtitle}>{item.subtitle}</Text> : null}
        </View>
        <View style={styles.timelineContent}>
          {item.title.trim() ? <EntryHeader title={item.title} styles={styles} /> : null}
          {item.description?.trim() ? <PdfMarkdown text={item.description} styles={styles} showLinks={showLinks} imageLabel={labels.atsPdf.image} untitledLabel={labels.atsPdf.untitled} /> : null}
        </View>
      </View>
    ) : (
      <View key={item.id} style={styles.entry}>
        {item.title.trim() ? <EntryHeader title={item.title} styles={styles} /> : null}
        {item.subtitle?.trim() ? <Text style={styles.subtitle}>{item.subtitle}</Text> : null}
        {item.description?.trim() ? <PdfMarkdown text={item.description} styles={styles} showLinks={showLinks} imageLabel={labels.atsPdf.image} untitledLabel={labels.atsPdf.untitled} /> : null}
      </View>
    ));
  } else {
    if (entry === "identity") return null;
    switch (entry) {
      case "about":
        content = <PdfMarkdown text={cv.about} styles={styles} showLinks={showLinks} imageLabel={labels.atsPdf.image} untitledLabel={labels.atsPdf.untitled} />;
        break;
      case "skills":
        content = (
          <View style={compactGrid ? styles.gridList : styles.skillList}>
            {cv.skills.map((skill, index) => (
              <Text key={`${skill}-${index}`} style={compactGrid ? styles.gridCell : styles.skill}>
                {compactGrid ? `•  ${skill}` : `${skill}${index < cv.skills.length - 1 ? "  •  " : ""}`}
              </Text>
            ))}
          </View>
        );
        break;
      case "languages":
        content = (
          <View style={compactGrid ? styles.gridList : {}}>
            {cv.languages.map((language) => (
              <Text key={language.id} style={compactGrid ? styles.gridCell : styles.entry}>
                <Text style={styles.entryTitle}>{getCvLanguageName(language.code, language.name, cvLocale)}</Text>
                {language.level ? ` — ${language.level}` : ""}
              </Text>
            ))}
          </View>
        );
        break;
      case "experience":
        content = cv.experience.map((item) => timeline ? (
          <View key={item.id} style={styles.timelineEntryRow}>
            <View style={styles.timelineMeta}>
              <Text style={styles.dates}>{formatDateRange(item.startDate, item.endDate, item.current, cvLocale)}</Text>
              {item.company && item.company !== item.role ? <Text style={styles.metadataItem}>{item.company}</Text> : null}
              {item.location ? (showLinks ? <Link src={locationUrl(item.location)} style={[styles.metadataItem, styles.link]}>{item.location}</Link> : <Text style={styles.metadataItem}>{item.location}</Text>) : null}
            </View>
            <View style={styles.timelineContent}>
              <EntryHeader title={item.role || item.company} styles={styles} />
              {item.description ? <PdfMarkdown text={item.description} styles={styles} showLinks={showLinks} imageLabel={labels.atsPdf.image} untitledLabel={labels.atsPdf.untitled} /> : null}
            </View>
          </View>
        ) : (
          <View key={item.id} style={styles.entry}>
            <EntryHeader title={item.role || item.company} dates={formatDateRange(item.startDate, item.endDate, item.current, cvLocale)} styles={styles} />
            {item.company || item.location ? (
              <View style={styles.metadata}>
                {item.company && item.company !== item.role ? <Text style={styles.metadataItem}>{item.company}</Text> : null}
                {item.location ? (showLinks ? <Link src={locationUrl(item.location)} style={[styles.metadataItem, styles.link]}>{item.location}</Link> : <Text style={styles.metadataItem}>{item.location}</Text>) : null}
              </View>
            ) : null}
            {item.description ? <PdfMarkdown text={item.description} styles={styles} showLinks={showLinks} imageLabel={labels.atsPdf.image} untitledLabel={labels.atsPdf.untitled} /> : null}
          </View>
        ));
        break;
      case "projects":
        content = cv.projects.map((project) => {
          const url = safeHttpUrl(project.url);
          return timeline ? (
            <View key={project.id} style={styles.timelineEntryRow}>
              <View style={styles.timelineMeta}>
                {showLinks && url ? <Link src={url} style={[styles.metadataItem, styles.link]}>{displayUrl(url)}</Link> : null}
                {project.tech?.length ? <Text style={styles.subtitle}>{project.tech.join(", ")}</Text> : null}
              </View>
              <View style={styles.timelineContent}>
                <EntryHeader title={project.name} styles={styles} />
                {project.description ? <PdfMarkdown text={project.description} styles={styles} showLinks={showLinks} imageLabel={labels.atsPdf.image} untitledLabel={labels.atsPdf.untitled} /> : null}
              </View>
            </View>
          ) : (
            <View key={project.id} style={styles.entry}>
              <View style={styles.entryHeader} wrap={false}>
                <Text style={[styles.entryTitle, styles.entryHeaderText]}>{project.name}</Text>
                {showLinks && url ? <Link src={url} style={[styles.dates, styles.link]}>{displayUrl(url)}</Link> : null}
              </View>
              {project.tech?.length ? <Text style={styles.subtitle}>{project.tech.join(", ")}</Text> : null}
              {project.description ? <PdfMarkdown text={project.description} styles={styles} showLinks={showLinks} imageLabel={labels.atsPdf.image} untitledLabel={labels.atsPdf.untitled} /> : null}
            </View>
          );
        });
        break;
      case "education":
        content = cv.education.map((item) => timeline ? (
          <View key={item.id} style={styles.timelineEntryRow}>
            <View style={styles.timelineMeta}>
              <Text style={styles.dates}>{formatDateRange(item.startDate, item.endDate, item.current, cvLocale)}</Text>
              {item.institution && item.institution !== item.degree ? <Text style={styles.metadataItem}>{item.institution}</Text> : null}
            </View>
            <View style={styles.timelineContent}>
              <EntryHeader title={item.degree || item.institution} styles={styles} />
              {item.description ? <PdfMarkdown text={item.description} styles={styles} showLinks={showLinks} imageLabel={labels.atsPdf.image} untitledLabel={labels.atsPdf.untitled} /> : null}
            </View>
          </View>
        ) : (
          <View key={item.id} style={styles.entry}>
            <EntryHeader title={item.degree || item.institution} dates={formatDateRange(item.startDate, item.endDate, item.current, cvLocale)} styles={styles} />
            {item.institution && item.institution !== item.degree ? <View style={styles.metadata}><Text style={styles.metadataItem}>{item.institution}</Text></View> : null}
            {item.description ? <PdfMarkdown text={item.description} styles={styles} showLinks={showLinks} imageLabel={labels.atsPdf.image} untitledLabel={labels.atsPdf.untitled} /> : null}
          </View>
        ));
        break;
    }
  }

  const inner = (
    <>
      {!hideTitle ? <Text style={styles.sectionTitle} minPresenceAhead={20}>{sectionTitle(cv, entry, labels)}</Text> : null}
      {content}
    </>
  );
  if (bare) return <View>{inner}</View>;
  return <View style={[styles.section, entry === "about" ? styles.aboutSection : {}]}>{inner}</View>;
}

function hasContent(cv: CvData, entry: SectionOrderEntry): boolean {
  if (typeof entry !== "string") {
    return Boolean(cv.customSections.find((section) => section.id === entry.custom)?.entries.some(customEntryHasContent));
  }
  switch (entry) {
    case "identity": return false;
    case "about": return Boolean(cv.about.trim());
    case "languages": return cv.languages.length > 0;
    case "experience": return cv.experience.length > 0;
    case "skills": return cv.skills.length > 0;
    case "projects": return cv.projects.length > 0;
    case "education": return cv.education.length > 0;
  }
}

export function AtsPdfDocument({ cv, username, settings, cvLocale, photoSource = null }: AtsPdfDocumentProps) {
  const labels = getCvLabels(cvLocale);
  const styles = createStyles(settings);
  const profile = cv.profile;
  const name = profile.fullName.trim() || username;
  const website = safeHttpUrl(profile.website);
  const email = emailUrl(profile.email);
  const phone = phoneUrl(profile.phone);
  const hasContacts = Boolean(profile.location || profile.email || profile.phone || (settings.showLinks && website));
  const showIdentityContacts = !["compact-grid", "studio-rail", "sidebar"].includes(settings.template);
  const metadata: Pick<DocumentProps, "title" | "author" | "subject" | "keywords" | "creator" | "producer"> = {
    title: `${name} CV`,
    author: name,
    subject: `${name} curriculum vitae`,
    keywords: "CV, resume, professional experience, education, skills",
    creator: "LnkBox",
    producer: "LnkBox",
  };
  const orderedSections = cv.sectionOrder.filter((entry) => hasContent(cv, entry));
  const mainSections = orderedSections.filter((entry) => entry !== "skills" && entry !== "languages");
  const section = (entry: SectionOrderEntry, options: { hideTitle?: boolean; bare?: boolean } = {}) => (
    <SectionContent key={sectionKey(entry)} entry={entry} cv={cv} cvLocale={cvLocale} labels={labels} styles={styles} showLinks={settings.showLinks} template={settings.template} {...options} />
  );
  const contacts = (
    textStyle: typeof styles.sidebarContact | typeof styles.contact | typeof styles.studioIntroText,
    linkStyle: typeof styles.sidebarLink | typeof styles.link | typeof styles.studioIntroText
  ) => (
    <>
      {profile.location ? (settings.showLinks ? <Link src={locationUrl(profile.location)} style={[textStyle, linkStyle]}>{profile.location}</Link> : <Text style={textStyle}>{profile.location}</Text>) : null}
      {profile.email ? (settings.showLinks && email ? <Link src={email} style={[textStyle, linkStyle]}>{profile.email}</Link> : <Text style={textStyle}>{profile.email}</Text>) : null}
      {profile.phone ? (settings.showLinks && phone ? <Link src={phone} style={[textStyle, linkStyle]}>{profile.phone}</Link> : <Text style={textStyle}>{profile.phone}</Text>) : null}
      {settings.showLinks && website ? <Link src={website} style={[textStyle, linkStyle]}>{displayUrl(website)}</Link> : null}
    </>
  );
  const standardIdentity = (
    <View style={[styles.identity, settings.includePhoto && photoSource ? styles.identityWithPhoto : {}]} wrap={false}>
      {settings.template === "modern" ? <><View style={styles.modernShape} /><View style={styles.modernShapeSmall} /></> : null}
      <View style={styles.identityText}>
        <Text style={styles.name}>{name}</Text>
        {profile.headline ? <Text style={styles.headline}>{profile.headline}</Text> : null}
        {showIdentityContacts && hasContacts ? <View style={styles.contacts}>{contacts(styles.contact, styles.link)}</View> : null}
      </View>
      {settings.includePhoto && photoSource ? <Image src={photoSource} style={styles.photo} /> : null}
    </View>
  );
  const hasSkills = orderedSections.includes("skills");
  const hasLanguages = orderedSections.includes("languages");
  const extractedGrid = (
    <View key="extracted-grid" style={styles.extractedGrid}>
      {hasContacts ? <View style={styles.extractedCell}><Text style={styles.extractedTitle}>{labels.contacts}</Text>{contacts(styles.sidebarContact, styles.sidebarLink)}</View> : null}
      {hasSkills ? <View style={styles.extractedCell}><Text style={styles.extractedTitle}>{labels.sections.skills}</Text>{cv.skills.map((skill, index) => <Text key={`${skill}-${index}`} style={styles.sidebarContact}>•  {skill}</Text>)}</View> : null}
      {hasLanguages ? <View style={styles.extractedCell}><Text style={styles.extractedTitle}>{labels.sections.languages}</Text>{cv.languages.map((language) => <Text key={language.id} style={styles.sidebarContact}><Text style={styles.entryTitle}>{getCvLanguageName(language.code, language.name, cvLocale)}</Text>{language.level ? ` — ${language.level}` : ""}</Text>)}</View> : null}
    </View>
  );
  const compactSections: ReactNode[] = [];
  let compactGridInserted = false;
  for (const entry of orderedSections) {
    if (entry === "skills" || entry === "languages") {
      if (!compactGridInserted) compactSections.push(extractedGrid);
      compactGridInserted = true;
    } else compactSections.push(section(entry));
  }
  if (!compactGridInserted && hasContacts) compactSections.unshift(extractedGrid);
  const aboutEntry = orderedSections.find((entry) => entry === "about");
  const studioMainSections = orderedSections.filter((entry) => entry !== "about" && entry !== "skills" && entry !== "languages");
  const hasStudioRail = hasContacts || hasSkills || hasLanguages;
  const studioRail = hasStudioRail ? (
    <View style={[styles.studioIntroRail, !aboutEntry ? styles.studioIntroRailOnly : {}]}>
      {hasContacts ? <><Text style={styles.studioIntroLabel}>{labels.contacts}</Text>{contacts(styles.studioIntroText, styles.studioIntroText)}</> : null}
      {hasSkills ? <><Text style={styles.studioIntroLabel}>{labels.sections.skills}</Text>{cv.skills.map((skill, index) => <Text key={`${skill}-${index}`} style={styles.studioIntroText}>•  {skill}</Text>)}</> : null}
      {hasLanguages ? <><Text style={styles.studioIntroLabel}>{labels.sections.languages}</Text>{cv.languages.map((language) => <Text key={language.id} style={styles.studioIntroText}>{getCvLanguageName(language.code, language.name, cvLocale)}{language.level ? ` — ${language.level}` : ""}</Text>)}</> : null}
    </View>
  ) : null;

  return (
    <Document {...metadata}>
      <Page size="A4" style={styles.page}>
        {standardIdentity}
        {settings.template === "sidebar" ? (
          hasContacts || hasSkills || hasLanguages ? (
            <View style={styles.sidebarBodyRow}>
              <View style={styles.sidebarBodyLeft}>
                {hasContacts ? <View style={styles.sidebarSection}><Text style={styles.sidebarSectionTitle}>{labels.contacts}</Text>{contacts(styles.sidebarContact, styles.sidebarLink)}</View> : null}
                {hasSkills ? <View style={styles.sidebarSection}><Text style={styles.sidebarSectionTitle}>{labels.sections.skills}</Text>{cv.skills.map((skill, index) => <Text key={`${skill}-${index}`} style={styles.sidebarEntry}>•  {skill}</Text>)}</View> : null}
                {hasLanguages ? <View style={styles.sidebarSection}><Text style={styles.sidebarSectionTitle}>{labels.sections.languages}</Text>{cv.languages.map((language) => <Text key={language.id} style={styles.sidebarEntry}><Text style={styles.sidebarEntryTitle}>{getCvLanguageName(language.code, language.name, cvLocale)}</Text>{language.level ? ` — ${language.level}` : ""}</Text>)}</View> : null}
              </View>
              <View style={styles.sidebarBodyRight}>{mainSections.map((entry) => section(entry))}</View>
            </View>
          ) : mainSections.map((entry) => section(entry))
        ) : settings.template === "timeline" ? (
          orderedSections.map((entry) => section(entry))
        ) : settings.template === "studio-rail" ? (
          <>
            {studioRail && aboutEntry ? <View style={styles.studioAboutRow}>{studioRail}<View style={styles.studioAboutContent}>{section(aboutEntry, { hideTitle: true, bare: true })}</View></View> : studioRail || (aboutEntry ? section(aboutEntry) : null)}
            {studioMainSections.map((entry) => section(entry))}
          </>
        ) : settings.template === "compact-grid" ? compactSections : orderedSections.map((entry) => section(entry))}
        <Text
          style={styles.footer}
          fixed
          render={({ pageNumber, totalPages }) => labels.atsPdf.pageOf(pageNumber, totalPages)}
        />
      </Page>
    </Document>
  );
}
