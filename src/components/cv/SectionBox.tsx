import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import {
  type CvData,
  type CvLocale,
  type SectionOrderEntry,
} from "@/types/database";
import { Markdown } from "@/components/cv/Markdown";
import { contrastTextColor } from "@/lib/color";
import { formatDateRange } from "@/lib/date";
import { getCvLabels, getCvLanguageName } from "@/lib/cv-i18n";

export function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-md border border-stone-200 bg-white px-6 py-6 dark:border-stone-800 dark:bg-stone-900">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-stone-400 dark:text-stone-500">
          {title}
        </h2>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Whether the section has any content worth showing (empty boxes are hidden). */
export function hasSectionContent(
  cv: CvData,
  entry: SectionOrderEntry
): boolean {
  if (typeof entry !== "string") {
    const custom = cv.customSections.find((s) => s.id === entry.custom);
    if (!custom) return false;
    return custom.entries.some(
      (item) => item.title.trim() || item.description?.trim()
    );
  }
  switch (entry) {
    case "about":
      return Boolean(cv.about.trim());
    case "experience":
      return cv.experience.length > 0;
    case "skills":
      return cv.skills.length > 0;
    case "languages":
      return cv.languages.length > 0;
    case "projects":
      return cv.projects.length > 0;
    case "education":
      return cv.education.length > 0;
    case "identity":
      return true;
  }
}

interface SectionBoxProps {
  cv: CvData;
  entry: SectionOrderEntry;
  accent: string;
  cvLocale: CvLocale;
  action?: ReactNode;
}

/** Renders one CV section box (built-in or custom) for the given order entry. */
export function SectionBox({ cv, entry, accent, cvLocale, action }: SectionBoxProps) {
  const labels = getCvLabels(cvLocale);

  if (typeof entry !== "string") {
    const custom = cv.customSections.find((s) => s.id === entry.custom);
    if (!custom) return null;
    return (
      <Section
        key={custom.id}
        title={custom.title || labels.customSection}
        action={action}
      >
        <ul className="flex flex-col gap-6">
          {custom.entries.map((item) => (
            <li key={item.id} className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                {item.title}
              </h3>
              {item.subtitle && (
                <p className="text-sm text-stone-600 dark:text-stone-400">
                  {item.subtitle}
                </p>
              )}
              {item.description && (
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                  {item.description}
                </p>
              )}
            </li>
          ))}
        </ul>
      </Section>
    );
  }

  switch (entry) {
    case "about":
      return (
        <Section key="about" title={labels.sections.about} action={action}>
          <Markdown accent={accent}>{cv.about}</Markdown>
        </Section>
      );
    case "skills":
      return (
        <Section key="skills" title={labels.sections.skills} action={action}>
          <div className="flex flex-wrap gap-1.5">
            {cv.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border px-2.5 py-1 font-mono text-xs font-medium"
                style={{
                  backgroundColor: accent,
                  borderColor: accent,
                  color: contrastTextColor(accent),
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </Section>
      );
    case "languages":
      return (
        <Section key="languages" title={labels.sections.languages} action={action}>
          <ul className="flex flex-wrap gap-2">
            {cv.languages.map((lang) => (
              <li
                key={lang.id}
                className="flex w-fit items-baseline gap-1.5 rounded-md border border-stone-200 bg-stone-50 px-3 py-1.5 dark:border-stone-800 dark:bg-stone-900"
              >
                <span className="text-sm font-medium text-stone-900 dark:text-stone-100">
                  {getCvLanguageName(lang.code, lang.name, cvLocale)}
                </span>
                {lang.level && (
                  <span className="font-mono text-xs text-stone-500 dark:text-stone-400">
                    {lang.level}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Section>
      );
    case "experience":
      return (
        <Section key="experience" title={labels.sections.experience} action={action}>
          <ul className="flex flex-col gap-6">
            {cv.experience.map((item) => {
              const range = formatDateRange(
                item.startDate,
                item.endDate,
                item.current,
                cvLocale
              );
              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-1 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-x-6 sm:gap-y-1"
                >
                  <span className="font-mono text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                    {range ?? ""}
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                      {item.role}
                    </h3>
                    {item.company && (
                      <p className="text-sm text-stone-600 dark:text-stone-400">
                        {item.company}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                        {item.description}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Section>
      );
    case "projects":
      return (
        <Section key="projects" title={labels.sections.projects} action={action}>
          <ul className="flex flex-col gap-6">
            {cv.projects.map((project) => (
              <li key={project.id} className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                    {project.name}
                  </h3>
                  {project.url && (
                    <a
                      href={
                        project.url.startsWith("http")
                          ? project.url
                          : `https://${project.url}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={labels.openProject(project.name)}
                      style={{ color: 'var(--accent-color, ' + accent + ')' }}
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden />
                    </a>
                  )}
                </div>
                {project.description && (
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                    {project.description}
                  </p>
                )}
                {project.tech && project.tech.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.tech.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-sm border border-stone-200 bg-stone-50 px-2 py-0.5 font-mono text-[11px] text-stone-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-400"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Section>
      );
    case "education":
      return (
        <Section key="education" title={labels.sections.education} action={action}>
          <ul className="flex flex-col gap-6">
            {cv.education.map((item) => {
              const range = formatDateRange(
                item.startDate,
                item.endDate,
                item.current,
                cvLocale
              );
              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-1 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-x-6 sm:gap-y-1"
                >
                  <span className="font-mono text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                    {range ?? ""}
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                      {item.degree}
                    </h3>
                    {item.institution && (
                      <p className="text-sm text-stone-600 dark:text-stone-400">
                        {item.institution}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                        {item.description}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Section>
      );
  }
}
