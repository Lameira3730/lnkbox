"use client";

import React, { type CSSProperties, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getCvLabels, getCvLanguageName, type CvLabels } from "@/lib/cv-i18n";
import { formatDateRange } from "@/lib/date";
import { resolvePdfColors } from "@/lib/pdf-colors";
import type { CustomEntry, CvData, CvLocale, PdfSettings, PdfTemplate, SectionOrderEntry } from "@/types/database";

interface AtsPdfPreviewProps {
  cv: CvData;
  username: string;
  settings: PdfSettings;
  cvLocale: CvLocale;
  photoSource?: string | null;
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

function PreviewMarkdown({
  text,
  showLinks,
  labels,
}: {
  text: string;
  showLinks: boolean;
  labels: CvLabels["atsPdf"];
}) {
  return (
    <div className="ats-preview-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => {
            const url = safeHttpUrl(href, true);
            return showLinks && url ? (
              <a href={url} target="_blank" rel="noreferrer">{children}</a>
            ) : (
              <span>{children}</span>
            );
          },
          img: ({ alt }) => <span>[{labels.image}: {alt || labels.untitled}]</span>,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}

function EntryHeader({ title, dates }: { title: string; dates?: string | null }) {
  return (
    <div className="ats-entry-header">
      <strong>{title}</strong>
      {dates ? <span className="ats-muted ats-dates">{dates}</span> : null}
    </div>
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
  cvLocale,
  labels,
  showLinks,
  template,
  hideTitle = false,
  bare = false,
}: {
  entry: SectionOrderEntry;
  cv: CvData;
  cvLocale: CvLocale;
  labels: CvLabels;
  showLinks: boolean;
  template: PdfTemplate;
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
      <div key={item.id} className="ats-timeline-entry-row">
        <div className="ats-timeline-meta">{item.subtitle?.trim() ? <div className="ats-muted ats-detail">{item.subtitle}</div> : null}</div>
        <div className="ats-timeline-content">
          {item.title.trim() ? <EntryHeader title={item.title} /> : null}
          {item.description?.trim() ? <PreviewMarkdown text={item.description} showLinks={showLinks} labels={labels.atsPdf} /> : null}
        </div>
      </div>
    ) : (
      <div key={item.id} className="ats-entry">
        {item.title.trim() ? <strong>{item.title}</strong> : null}
        {item.subtitle?.trim() ? <div className="ats-muted ats-detail">{item.subtitle}</div> : null}
        {item.description?.trim() ? <PreviewMarkdown text={item.description} showLinks={showLinks} labels={labels.atsPdf} /> : null}
      </div>
    ));
  } else {
    if (entry === "identity") return null;
    switch (entry) {
      case "about":
        content = <PreviewMarkdown text={cv.about} showLinks={showLinks} labels={labels.atsPdf} />;
        break;
      case "skills":
        content = compactGrid ? <div className="ats-grid-list">{cv.skills.map((skill, index) => <div key={`${skill}-${index}`} className="ats-grid-cell">• {skill}</div>)}</div> : <div>{cv.skills.join("  •  ")}</div>;
        break;
      case "languages":
        content = <div className={compactGrid ? "ats-grid-list" : undefined}>{cv.languages.map((language) => <div key={language.id} className={compactGrid ? "ats-grid-cell" : "ats-entry"}><strong>{getCvLanguageName(language.code, language.name, cvLocale)}</strong>{language.level ? ` — ${language.level}` : ""}</div>)}</div>;
        break;
      case "experience":
        content = cv.experience.map((item) => timeline ? (
          <div key={item.id} className="ats-timeline-entry-row">
            <div className="ats-timeline-meta">
              <div className="ats-muted ats-detail">{formatDateRange(item.startDate, item.endDate, item.current, cvLocale)}</div>
              {item.company && item.company !== item.role ? <div className="ats-metadata-item">{item.company}</div> : null}
              {item.location ? showLinks ? <a className="ats-link ats-metadata-item" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location)}`} target="_blank" rel="noreferrer">{item.location}</a> : <div className="ats-metadata-item">{item.location}</div> : null}
            </div>
            <div className="ats-timeline-content"><EntryHeader title={item.role || item.company} />{item.description ? <PreviewMarkdown text={item.description} showLinks={showLinks} labels={labels.atsPdf} /> : null}</div>
          </div>
        ) : (
          <div key={item.id} className="ats-entry">
            <EntryHeader title={item.role || item.company} dates={formatDateRange(item.startDate, item.endDate, item.current, cvLocale)} />
            {item.company || item.location ? <div className="ats-metadata">{item.company && item.company !== item.role ? <span className="ats-metadata-item">{item.company}</span> : null}{item.location ? showLinks ? <a className="ats-link ats-metadata-item" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location)}`} target="_blank" rel="noreferrer">{item.location}</a> : <span className="ats-metadata-item">{item.location}</span> : null}</div> : null}
            {item.description ? <PreviewMarkdown text={item.description} showLinks={showLinks} labels={labels.atsPdf} /> : null}
          </div>
        ));
        break;
      case "projects":
        content = cv.projects.map((project) => {
          const url = safeHttpUrl(project.url);
          return timeline ? (
            <div key={project.id} className="ats-timeline-entry-row">
              <div className="ats-timeline-meta">
                {showLinks && url ? <a className="ats-link ats-metadata-item" href={url} target="_blank" rel="noreferrer">{displayUrl(url)}</a> : null}
                {project.tech?.length ? <div className="ats-muted ats-detail">{project.tech.join(", ")}</div> : null}
              </div>
              <div className="ats-timeline-content"><EntryHeader title={project.name} />{project.description ? <PreviewMarkdown text={project.description} showLinks={showLinks} labels={labels.atsPdf} /> : null}</div>
            </div>
          ) : (
            <div key={project.id} className="ats-entry">
              <div className="ats-entry-header"><strong>{project.name}</strong>{showLinks && url ? <a className="ats-link ats-muted ats-detail ats-dates" href={url} target="_blank" rel="noreferrer">{displayUrl(url)}</a> : null}</div>
              {project.tech?.length ? <div className="ats-muted ats-detail">{project.tech.join(", ")}</div> : null}
              {project.description ? <PreviewMarkdown text={project.description} showLinks={showLinks} labels={labels.atsPdf} /> : null}
            </div>
          );
        });
        break;
      case "education":
        content = cv.education.map((item) => timeline ? (
          <div key={item.id} className="ats-timeline-entry-row">
            <div className="ats-timeline-meta"><div className="ats-muted ats-detail">{formatDateRange(item.startDate, item.endDate, item.current, cvLocale)}</div>{item.institution && item.institution !== item.degree ? <div className="ats-metadata-item">{item.institution}</div> : null}</div>
            <div className="ats-timeline-content"><EntryHeader title={item.degree || item.institution} />{item.description ? <PreviewMarkdown text={item.description} showLinks={showLinks} labels={labels.atsPdf} /> : null}</div>
          </div>
        ) : (
          <div key={item.id} className="ats-entry"><EntryHeader title={item.degree || item.institution} dates={formatDateRange(item.startDate, item.endDate, item.current, cvLocale)} />{item.institution && item.institution !== item.degree ? <div className="ats-metadata"><span className="ats-metadata-item">{item.institution}</span></div> : null}{item.description ? <PreviewMarkdown text={item.description} showLinks={showLinks} labels={labels.atsPdf} /> : null}</div>
        ));
        break;
    }
  }

  if (bare) return <div>{content}</div>;
  return <section className={`ats-section${entry === "about" ? " ats-about" : ""}`}>{!hideTitle ? <h2>{sectionTitle(cv, entry, labels)}</h2> : null}{content}</section>;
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

export function AtsPdfPreview({
  cv,
  username,
  settings,
  cvLocale,
  photoSource = null,
}: AtsPdfPreviewProps) {
  const labels = getCvLabels(cvLocale);
  const profile = cv.profile;
  const name = profile.fullName.trim() || username;
  const website = safeHttpUrl(profile.website);
  const lineHeight = 1.32 + (settings.textSize - 8.5) * 0.065;
  const templateTokens = {
    classic: {
      family: "Arial, Helvetica, sans-serif",
      nameScale: 2.35,
    },
    modern: {
      family: "Arial, Helvetica, sans-serif",
      nameScale: 2.55,
    },
    minimal: {
      family: "Arial, Helvetica, sans-serif",
      nameScale: 2.15,
    },
    executive: {
      family: "Arial, Helvetica, sans-serif",
      nameScale: 2.4,
    },
    editorial: {
      family: "Georgia, 'Times New Roman', serif",
      nameScale: 2.55,
    },
    boxed: {
      family: "Arial, Helvetica, sans-serif",
      nameScale: 2.35,
    },
    "compact-grid": {
      family: "Arial, Helvetica, sans-serif",
      nameScale: 2.3,
    },
    timeline: {
      family: "Arial, Helvetica, sans-serif",
      nameScale: 2.35,
    },
    "studio-rail": {
      family: "Georgia, 'Times New Roman', serif",
      nameScale: 2.55,
    },
    sidebar: {
      family: "Arial, Helvetica, sans-serif",
      nameScale: 2.35,
    },
  }[settings.template];
  const pdfTokens = resolvePdfColors(settings.template, settings);
  const previewStyle = {
    "--ats-family": templateTokens.family,
    "--ats-body": `${settings.textSize}pt`,
    "--ats-detail": `${Math.max(7.5, settings.textSize - 0.75)}pt`,
    "--ats-title": `${settings.textSize + 2.25}pt`,
    "--ats-name": `${settings.textSize * templateTokens.nameScale}pt`,
    "--ats-line-height": lineHeight,
    "--ats-color": pdfTokens.ink,
    "--ats-muted": pdfTokens.muted,
    "--ats-accent": pdfTokens.accent,
    "--ats-pale": pdfTokens.pale,
    "--ats-on-accent": pdfTokens.onAccent,
    "--ats-accent-soft": pdfTokens.accentSoft,
    "--ats-secondary": pdfTokens.secondary,
    "--ats-border": pdfTokens.border,
  } as CSSProperties;
  const contactClass = "ats-contact" + (settings.showLinks ? " ats-link" : "");
  const orderedSections = cv.sectionOrder.filter((entry) => hasContent(cv, entry));
  const hasContacts = Boolean(profile.location || profile.email || profile.phone || (settings.showLinks && website));
  const showIdentityContacts = !["compact-grid", "studio-rail", "sidebar"].includes(settings.template);
  const mainSections = orderedSections.filter((entry) => entry !== "skills" && entry !== "languages");
  const hasSkills = orderedSections.includes("skills");
  const hasLanguages = orderedSections.includes("languages");
  const section = (
    entry: SectionOrderEntry,
    options: { hideTitle?: boolean; bare?: boolean } = {}
  ) => (
    <SectionContent
      key={sectionKey(entry)}
      entry={entry}
      cv={cv}
      cvLocale={cvLocale}
      labels={labels}
      showLinks={settings.showLinks}
      template={settings.template}
      {...options}
    />
  );
  const contacts = (className = "ats-contacts") => hasContacts ? (
    <div className={className}>
      {profile.location ? settings.showLinks ? (
        <a className={contactClass} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.location)}`} target="_blank" rel="noreferrer">{profile.location}</a>
      ) : <span className={contactClass}>{profile.location}</span> : null}
      {profile.email ? settings.showLinks ? (
        <a className={contactClass} href={`mailto:${profile.email}`}>{profile.email}</a>
      ) : <span className={contactClass}>{profile.email}</span> : null}
      {profile.phone ? settings.showLinks ? (
        <a className={contactClass} href={`tel:${profile.phone.replace(/[^\d+*#,;]/g, "")}`}>{profile.phone}</a>
      ) : <span className={contactClass}>{profile.phone}</span> : null}
      {settings.showLinks && website ? (
        <a className={contactClass} href={website} target="_blank" rel="noreferrer">{displayUrl(website)}</a>
      ) : null}
    </div>
  ) : null;
  const extractedGrid = (
    <div className="ats-extracted-grid">
      {hasContacts ? <section className="ats-extracted-cell"><h2 className="ats-extracted-title">{labels.contacts}</h2>{contacts("ats-extracted-contacts")}</section> : null}
      {hasSkills ? <section className="ats-extracted-cell"><h2 className="ats-extracted-title">{labels.sections.skills}</h2><div className="ats-grid-list">{cv.skills.map((skill, index) => <div key={`${skill}-${index}`} className="ats-grid-cell">• {skill}</div>)}</div></section> : null}
      {hasLanguages ? <section className="ats-extracted-cell"><h2 className="ats-extracted-title">{labels.sections.languages}</h2>{cv.languages.map((language) => <div key={language.id}><strong>{getCvLanguageName(language.code, language.name, cvLocale)}</strong>{language.level ? ` — ${language.level}` : ""}</div>)}</section> : null}
    </div>
  );
  const compactSections: ReactNode[] = [];
  let compactGridAdded = false;
  for (const entry of orderedSections) {
    if (entry === "skills" || entry === "languages") {
      if (!compactGridAdded) {
        compactSections.push(<React.Fragment key="extracted-grid">{extractedGrid}</React.Fragment>);
        compactGridAdded = true;
      }
    } else compactSections.push(section(entry));
  }
  if (!compactGridAdded && hasContacts) compactSections.unshift(<React.Fragment key="extracted-grid">{extractedGrid}</React.Fragment>);
  const aboutEntry = orderedSections.find((entry) => entry === "about");
  const studioRail = hasContacts || hasSkills || hasLanguages ? (
    <aside className={`ats-studio-intro-rail${aboutEntry ? "" : " ats-studio-intro-rail-only"}`}>
      {hasContacts ? <section className="ats-studio-intro-entry"><h2 className="ats-studio-intro-label">{labels.contacts}</h2>{contacts("ats-studio-contacts")}</section> : null}
      {hasSkills ? <section className="ats-studio-intro-entry"><h2 className="ats-studio-intro-label">{labels.sections.skills}</h2>{cv.skills.map((skill, index) => <div key={`${skill}-${index}`}>• {skill}</div>)}</section> : null}
      {hasLanguages ? <section className="ats-studio-intro-entry"><h2 className="ats-studio-intro-label">{labels.sections.languages}</h2>{cv.languages.map((language) => <div key={language.id}><strong>{getCvLanguageName(language.code, language.name, cvLocale)}</strong>{language.level ? ` — ${language.level}` : ""}</div>)}</section> : null}
    </aside>
  ) : null;
  const identity = (
    <header className={`ats-identity ${settings.includePhoto && photoSource ? "ats-identity-with-photo" : ""}`}>
      {settings.template === "modern" ? (
        <>
          <span className="ats-modern-shape" aria-hidden />
          <span className="ats-modern-shape-small" aria-hidden />
        </>
      ) : null}
      <div className="ats-identity-copy min-w-0 flex-1">
        <h1>{name}</h1>
        {profile.headline ? <div className="ats-headline ats-muted">{profile.headline}</div> : null}
        {showIdentityContacts ? contacts() : null}
      </div>
      {settings.includePhoto && photoSource ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photoSource} alt="" className="ats-photo" />
      ) : null}
    </header>
  );

  return (
    <div className="min-h-[28rem] flex-1 overflow-auto rounded-lg bg-slate-300 p-3 lg:min-h-0 lg:p-5">
      <article
        className={`ats-preview-page ats-template-${settings.template} mx-auto min-h-[70.1875rem] w-[49.625rem] shrink-0 bg-white text-left shadow-md`}
        style={previewStyle}
        aria-label={labels.atsPdf.previewAria}
      >
        {identity}
        {settings.template === "sidebar" ? (
          hasContacts || hasSkills || hasLanguages ? (
            <div className="ats-sidebar-body-row">
              <aside className="ats-sidebar-body-left">
                {hasContacts ? <section className="ats-sidebar-section"><h2>{labels.contacts}</h2>{contacts("ats-sidebar-contacts")}</section> : null}
                {hasSkills ? <section className="ats-sidebar-section"><h2>{labels.sections.skills}</h2>{cv.skills.map((skill, index) => <div key={`${skill}-${index}`}>• {skill}</div>)}</section> : null}
                {hasLanguages ? <section className="ats-sidebar-section"><h2>{labels.sections.languages}</h2>{cv.languages.map((language) => <div key={language.id}><strong>{getCvLanguageName(language.code, language.name, cvLocale)}</strong>{language.level ? ` — ${language.level}` : ""}</div>)}</section> : null}
              </aside>
              <main className="ats-sidebar-body-main">{mainSections.map((entry) => section(entry))}</main>
            </div>
          ) : mainSections.map((entry) => section(entry))
        ) : settings.template === "studio-rail" ? (
          <>
            {studioRail && aboutEntry ? (
              <div className="ats-studio-about-row">
                {studioRail}
                <div className="ats-studio-about-content">{section(aboutEntry, { hideTitle: true, bare: true })}</div>
              </div>
            ) : studioRail || (aboutEntry ? section(aboutEntry) : null)}
            {mainSections.filter((entry) => entry !== "about").map((entry) => section(entry))}
          </>
        ) : settings.template === "compact-grid" ? compactSections : orderedSections.map((entry) => section(entry))}

        <footer>{labels.atsPdf.pagePreview}</footer>
      </article>
      <p className="ats-preview-notice">{labels.atsPdf.previewNotice}</p>

      <style jsx global>{`
        .ats-preview-page {
          box-sizing: border-box;
          padding: 40px 42px 42px;
          font-family: var(--ats-family);
          font-size: var(--ats-body);
          line-height: var(--ats-line-height);
          color: var(--ats-color);
        }
        .ats-template-minimal { padding: 50px 50px 44px; }
        .ats-preview-page * { box-sizing: border-box; }
        .ats-preview-page h1, .ats-preview-page h2, .ats-preview-page p,
        .ats-preview-page blockquote, .ats-preview-page pre,
        .ats-preview-page ul, .ats-preview-page ol, .ats-preview-page table { margin: 0; }
        .ats-identity { position: relative; }
        .ats-identity-copy { position: relative; z-index: 1; }
        .ats-template-classic .ats-identity {
          padding: 4px 112px 13px 13px;
          margin-bottom: 4px;
          border-left: 4px solid var(--ats-accent);
        }
        .ats-template-classic .ats-identity:not(.ats-identity-with-photo) { padding-right: 13px; }
        .ats-template-modern .ats-identity {
          min-height: 104px;
          padding: 7px 128px 15px 16px;
          margin-bottom: 7px;
          overflow: hidden;
          border-bottom: 3px solid var(--ats-accent);
        }
        .ats-modern-shape, .ats-modern-shape-small { position: absolute; display: block; background: var(--ats-accent); transform: skewX(-18deg); }
        .ats-modern-shape { top: -30px; right: 15px; width: 73px; height: 142px; }
        .ats-modern-shape-small { top: 4px; right: 96px; width: 17px; height: 74px; opacity: .28; }
        .ats-template-minimal .ats-identity { padding-bottom: 18px; margin-bottom: 12px; }
        .ats-template-executive .ats-identity {
          margin: -40px -42px 12px;
          padding: 32px 42px 25px;
          background: var(--ats-accent);
          color: var(--ats-on-accent);
        }
        .ats-template-executive .ats-muted, .ats-template-executive .ats-link { color: var(--ats-accent-soft); }
        .ats-template-editorial .ats-identity { padding: 3px 0 15px; margin-bottom: 10px; border-top: 5px solid var(--ats-accent); border-bottom: 1.5px solid var(--ats-accent); }
        .ats-template-boxed .ats-identity { padding: 15px 16px; margin-bottom: 11px; border: 2px solid var(--ats-accent); }
        .ats-identity-with-photo { display: flex; align-items: center; }
        .ats-template-modern .ats-identity-with-photo { padding-right: 130px; }
        .ats-template-executive .ats-identity-with-photo { padding-right: 42px; }
        .ats-preview-page h1 { font-size: var(--ats-name); line-height: 1.08; font-weight: 700; }
        .ats-template-modern h1 { color: var(--ats-accent); letter-spacing: -.2px; }
        .ats-template-minimal h1 { letter-spacing: .8px; font-weight: 500; }
        .ats-template-editorial h1 { color: var(--ats-accent); line-height: 1; }
        .ats-headline { margin-top: 5px; font-size: calc(var(--ats-body) + 1pt); }
        .ats-template-modern .ats-headline { font-weight: 700; letter-spacing: 1px; text-transform: uppercase; }
        .ats-template-editorial .ats-headline { font-style: italic; }
        .ats-contacts { display: flex; flex-wrap: wrap; margin-top: 7px; }
        .ats-template-modern .ats-contacts { margin-top: 10px; }
        .ats-contact { margin: 0 11px 2px 0; font-size: var(--ats-detail); color: inherit; }
        .ats-photo { width: 96px; height: 96px; margin-left: 20px; flex: 0 0 auto; object-fit: cover; }
        .ats-template-classic .ats-photo { position: absolute; top: 0; right: 0; margin: 0; }
        .ats-template-modern .ats-photo { position: absolute; z-index: 2; top: 7px; right: 18px; width: 96px; height: 96px; margin: 0; border: 3px solid #fff; }
        .ats-template-minimal .ats-photo { width: 92px; height: 92px; border-radius: 50%; }
        .ats-template-executive .ats-photo { border: 2px solid var(--ats-secondary); }
        .ats-template-editorial .ats-photo { border-radius: 50%; border: 2px solid var(--ats-accent); }
        .ats-template-boxed .ats-photo { border: 2px solid var(--ats-accent); }
        .ats-section { margin-top: 11px; }
        .ats-template-classic .ats-section { padding-left: 10px; border-left: 2.5px solid var(--ats-accent); }
        .ats-template-modern .ats-section { margin-top: 14px; }
        .ats-template-minimal .ats-section { margin-top: 17px; }
        .ats-template-boxed .ats-section { margin-top: 10px; padding: 10px 12px 5px; border: 1px solid var(--ats-border); background: var(--ats-pale); }
        .ats-about { margin-top: 9px; padding: 7px 9px 6px; background: var(--ats-pale); }
        .ats-template-minimal .ats-about, .ats-template-editorial .ats-about { padding: 0; background: transparent; }
        .ats-template-executive .ats-about { border-top: 1px solid var(--ats-secondary); border-bottom: 1px solid var(--ats-secondary); }
        .ats-template-boxed .ats-about { margin-top: 10px; }
        .ats-section > h2 {
          margin-bottom: 7px;
          padding-bottom: 3px;
          border-bottom: 1px solid var(--ats-accent);
          color: var(--ats-accent);
          font-size: var(--ats-title);
          font-weight: 700;
          letter-spacing: .9px;
          line-height: inherit;
          text-transform: uppercase;
        }
        .ats-template-modern .ats-section > h2 { padding: 4px 7px; border: 0; background: var(--ats-accent); color: var(--ats-on-accent); letter-spacing: 1.5px; }
        .ats-template-minimal .ats-section > h2 { margin-bottom: 9px; padding: 0 0 4px; border-color: var(--ats-border); letter-spacing: .2px; text-transform: none; }
        .ats-template-executive .ats-section > h2 { color: var(--ats-secondary); border-color: var(--ats-secondary); }
        .ats-template-editorial .ats-section > h2 { font-family: Arial, Helvetica, sans-serif; border-top: 2px solid var(--ats-accent); border-bottom: 0; letter-spacing: 1.2px; }
        .ats-template-boxed .ats-section > h2 { padding: 0 0 3px; }
        .ats-entry { margin-bottom: 8px; break-inside: avoid; }
        .ats-template-modern .ats-entry, .ats-template-minimal .ats-entry { margin-bottom: 10px; }
        .ats-entry-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
        .ats-entry-header > strong { min-width: 0; flex: 1; font-size: calc(var(--ats-body) + .25pt); }
        .ats-dates { flex: 0 0 auto; text-align: right; }
        .ats-metadata { display: flex; flex-wrap: wrap; margin: 1px 0 2px; }
        .ats-metadata-item { margin-right: 9px; color: var(--ats-muted); font-size: var(--ats-detail); }
        .ats-muted { color: var(--ats-muted); }
        .ats-detail { font-size: var(--ats-detail); }
        .ats-link { color: var(--ats-accent); text-decoration: underline; }
        .ats-preview-page a { overflow-wrap: anywhere; }
        .ats-preview-markdown p { margin-bottom: 3px; }
        .ats-preview-markdown h1, .ats-preview-markdown h2,
        .ats-preview-markdown h3, .ats-preview-markdown h4,
        .ats-preview-markdown h5, .ats-preview-markdown h6 {
          margin: 3px 0 2px;
          font-size: calc(var(--ats-body) + .5pt);
          line-height: inherit;
          font-weight: 700;
        }
        .ats-preview-markdown h4, .ats-preview-markdown h5, .ats-preview-markdown h6 { font-size: var(--ats-body); }
        .ats-preview-markdown ul, .ats-preview-markdown ol { margin-bottom: 3px; padding-left: 16px; }
        .ats-preview-markdown ul ul, .ats-preview-markdown ol ol,
        .ats-preview-markdown ul ol, .ats-preview-markdown ol ul { margin: 2px 0 0 12px; }
        .ats-preview-markdown blockquote { margin-bottom: 3px; padding-left: 7px; border-left: 2px solid var(--ats-accent); color: var(--ats-muted); }
        .ats-preview-markdown code { font-family: Courier, monospace; font-size: var(--ats-detail); }
        .ats-preview-markdown pre { margin-bottom: 4px; padding: 5px; background: var(--ats-pale); white-space: pre-wrap; }
        .ats-preview-markdown table { width: 100%; margin-bottom: 4px; border-collapse: collapse; border-top: 1px solid var(--ats-accent); }
        .ats-preview-markdown th, .ats-preview-markdown td { padding: 2px 0; border-bottom: 1px solid var(--ats-border); text-align: left; }
        .ats-preview-markdown hr { margin: 5px 0; border: 0; border-top: 1px solid var(--ats-accent); }
        .ats-template-compact-grid { padding: 34px 34px 42px; }
        .ats-template-compact-grid .ats-identity {
          padding: 20px 138px 18px 34px;
          margin: -34px -34px 8px;
          background: var(--ats-accent);
          color: var(--ats-on-accent);
        }
        .ats-template-compact-grid .ats-identity:not(.ats-identity-with-photo) { padding-right: 34px; }
        .ats-template-compact-grid .ats-muted, .ats-template-compact-grid .ats-link { color: var(--ats-accent-soft); }
        .ats-template-compact-grid .ats-photo {
          position: absolute;
          top: 14px;
          right: 34px;
          width: 88px;
          height: 88px;
          margin: 0;
          border: 2px solid var(--ats-accent-soft);
        }
        .ats-template-compact-grid .ats-section {
          margin-top: 8px;
          padding: 7px 8px 4px;
          border: 1px solid var(--ats-border);
          background: var(--ats-pale);
        }
        .ats-template-compact-grid .ats-about { padding: 7px 8px 4px; }
        .ats-template-compact-grid .ats-entry { margin-bottom: 6px; }
        .ats-grid-list { display: flex; flex-wrap: wrap; margin-right: -6px; }
        .ats-grid-cell { width: 50%; padding-right: 6px; margin-bottom: 4px; }
        .ats-extracted-grid { display: flex; flex-wrap: wrap; margin-top: 8px; padding: 8px; border: 1px solid var(--ats-border); background: var(--ats-pale); }
        .ats-extracted-cell { width: 50%; min-width: 0; padding: 0 10px 7px 0; }
        .ats-extracted-title { margin: 0 0 5px; padding-bottom: 3px; border-bottom: 1px solid var(--ats-accent); color: var(--ats-accent); font-size: var(--ats-title); letter-spacing: .9px; text-transform: uppercase; }
        .ats-extracted-contacts .ats-contact { display: block; margin-bottom: 3px; color: var(--ats-color); }
        .ats-timeline-entry-row { display: flex; align-items: flex-start; margin-bottom: 10px; }
        .ats-timeline-meta { width: 28%; padding: 2px 12px 0 0; border-right: 2px solid var(--ats-accent); }
        .ats-timeline-content { width: 72%; padding-left: 14px; }
        .ats-template-studio-rail { position: relative; padding: 38px 38px 42px; }
        .ats-template-studio-rail .ats-identity { padding-bottom: 15px; border-bottom: 2.5px solid var(--ats-accent); }
        .ats-template-studio-rail .ats-section { margin-top: 13px; }
        .ats-template-studio-rail .ats-section > h2 { letter-spacing: 1.6px; }
        .ats-studio-about-row { display: flex; align-items: stretch; margin-top: 13px; }
        .ats-studio-intro-rail { width: 28%; flex: 0 0 28%; padding: 12px 10px; border-left: 4px solid var(--ats-secondary); background: var(--ats-accent); color: var(--ats-on-accent); }
        .ats-studio-intro-rail-only { width: 100%; flex-basis: 100%; }
        .ats-studio-intro-label { margin: 0 0 6px; padding-bottom: 3px; border-bottom: 1px solid var(--ats-accent-soft); font-family: Arial, Helvetica, sans-serif; font-size: calc(var(--ats-body) + 1pt); letter-spacing: 1.2px; text-transform: uppercase; }
        .ats-studio-intro-entry { margin-bottom: 13px; }
        .ats-studio-intro-entry > div { margin-bottom: 3px; }
        .ats-studio-contacts .ats-contact { display: block; margin: 0 0 4px; color: var(--ats-on-accent); }
        .ats-studio-about-content { width: 72%; min-width: 0; flex: 0 0 72%; padding: 10px 12px; background: var(--ats-pale); }
        .ats-studio-about-content .ats-section { margin-top: 0; }
        .ats-template-sidebar { position: relative; padding: 32px 32px 42px; }
        .ats-template-sidebar .ats-identity { padding: 16px 18px; margin-bottom: 12px; background: var(--ats-accent); color: var(--ats-on-accent); }
        .ats-template-sidebar .ats-muted { color: var(--ats-accent-soft); }
        .ats-template-sidebar .ats-photo { width: 88px; height: 88px; margin-left: 18px; border: 2px solid #fff; border-radius: 50%; }
        .ats-sidebar-body-row { display: flex; align-items: stretch; }
        .ats-sidebar-body-left { width: 30%; flex: 0 0 30%; padding: 12px 14px; background: var(--ats-pale); }
        .ats-sidebar-body-main { width: 70%; min-width: 0; flex: 0 0 70%; padding-left: 22px; }
        .ats-sidebar-contacts .ats-contact { display: block; margin: 0 0 5px; color: var(--ats-color); font-size: var(--ats-detail); overflow-wrap: anywhere; }
        .ats-sidebar-section h2 { margin: 0 0 7px; padding-bottom: 3px; border-bottom: 1px solid var(--ats-border); color: inherit; font-size: calc(var(--ats-body) + 1pt); letter-spacing: 1.1px; text-transform: uppercase; }
        .ats-sidebar-section { margin: 5px 0 12px; color: var(--ats-color); }
        .ats-sidebar-section div { margin-bottom: 4px; }
        .ats-template-sidebar .ats-sidebar-body-main .ats-section { margin-top: 11px; }
        .ats-template-sidebar footer { margin-left: 30%; }
        .ats-preview-page footer { margin-top: 18px; color: var(--ats-muted); font-size: 7.5pt; text-align: center; }
        .ats-preview-notice { width: 49.625rem; margin: 10px auto 0; color: #334155; font-size: 12px; font-weight: 600; text-align: center; }
      `}</style>
    </div>
  );
}
