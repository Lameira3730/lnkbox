"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveProfile } from "@/app/auth/actions";
import { AccentColorPicker } from "@/components/editor/AccentColorPicker";
import { ProfileSection } from "@/components/editor/sections/ProfileSection";
import { AboutSection } from "@/components/editor/sections/AboutSection";
import { ExperienceSection } from "@/components/editor/sections/ExperienceSection";
import { SkillsSection } from "@/components/editor/sections/SkillsSection";
import { LanguagesSection } from "@/components/editor/sections/LanguagesSection";
import { ProjectsSection } from "@/components/editor/sections/ProjectsSection";
import { EducationSection } from "@/components/editor/sections/EducationSection";
import { CustomSectionCard } from "@/components/editor/sections/CustomSectionCard";
import { newId } from "@/components/editor/useItemList";
import { Field } from "@/components/editor/ui";
import type { SectionControls } from "@/components/editor/SectionCard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { OwnerActionsBar } from "@/components/cv/OwnerActionsBar";
import {
  normalizeSectionOrder,
  type CustomSection,
  type CvData,
  type SectionKey,
} from "@/types/database";

interface EditorClientProps {
  username?: string;
  accentColor: string;
  initialCvData: CvData;
  isPro: boolean;
}

export function EditorClient({
  username,
  accentColor,
  initialCvData,
  isPro,
}: EditorClientProps) {
  const [cvData, setCvData] = useState<CvData>(initialCvData);
  const [color, setColor] = useState(accentColor);
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );
  const [error, setError] = useState<string | null>(null);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const router = useRouter();

  const sectionOrder = normalizeSectionOrder(
    cvData.sectionOrder,
    cvData.customSections.map((s) => s.id)
  ).filter((entry) => entry !== "identity");

  function updateProfile(patch: Partial<CvData["profile"]>) {
    setCvData((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }

  function moveEntryBy(index: number, direction: -1 | 1) {
    setCvData((prev) => {
      const order = normalizeSectionOrder(
        prev.sectionOrder,
        prev.customSections.map((s) => s.id)
      ).filter((entry) => entry !== "identity");
      const target = index + direction;
      if (index < 0 || target < 0 || target >= order.length) {
        return prev;
      }
      const next = [...order];
      next[index] = order[target];
      next[target] = order[index];
      return { ...prev, sectionOrder: next };
    });
  }

  function cardControlsFor(key: SectionKey): SectionControls {
    const index = sectionOrder.indexOf(key);
    return {
      index,
      total: sectionOrder.length,
      onMove: (direction) => moveEntryBy(index, direction),
    };
  }

  function customControlsFor(id: string): SectionControls {
    const index = sectionOrder.findIndex(
      (entry) => typeof entry !== "string" && entry.custom === id
    );
    return {
      index,
      total: sectionOrder.length,
      onMove: (direction) => moveEntryBy(index, direction),
    };
  }

  function addCustomSection(title: string) {
    const id = newId();
    setCvData((prev) => {
      const order = normalizeSectionOrder(
        prev.sectionOrder,
        prev.customSections.map((s) => s.id)
      ).filter((entry) => entry !== "identity");
      return {
        ...prev,
        customSections: [
          ...prev.customSections,
          { id, title, entries: [] },
        ],
        sectionOrder: [...order, { custom: id }],
      };
    });
  }

  function updateCustomSection(id: string, next: CustomSection) {
    setCvData((prev) => ({
      ...prev,
      customSections: prev.customSections.map((s) =>
        s.id === id ? next : s
      ),
    }));
  }

  function removeCustomSection(id: string) {
    setCvData((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((s) => s.id !== id),
      sectionOrder: prev.sectionOrder.filter(
        (entry) => typeof entry === "string" || entry.custom !== id
      ),
    }));
  }

  function handleAddCustomSection() {
    const title = newSectionTitle.trim();
    addCustomSection(title || "New section");
    setNewSectionTitle("");
  }

  function renderBodySection(key: SectionKey) {
    const controls = cardControlsFor(key);
    const step = sectionOrder.indexOf(key) + 3;
    switch (key) {
      case "about":
        return (
          <AboutSection
            key={key}
            step={step}
            value={cvData.about}
            onChange={(about) => setCvData((prev) => ({ ...prev, about }))}
            cardControls={controls}
          />
        );
      case "experience":
        return (
          <ExperienceSection
            key={key}
            step={step}
            items={cvData.experience}
            onChange={(experience) =>
              setCvData((prev) => ({ ...prev, experience }))
            }
            cardControls={controls}
          />
        );
      case "skills":
        return (
          <SkillsSection
            key={key}
            step={step}
            items={cvData.skills}
            onChange={(skills) => setCvData((prev) => ({ ...prev, skills }))}
            cardControls={controls}
          />
        );
      case "languages":
        return (
          <LanguagesSection
            key={key}
            step={step}
            items={cvData.languages}
            onChange={(languages) =>
              setCvData((prev) => ({ ...prev, languages }))
            }
            cardControls={controls}
          />
        );
      case "projects":
        return (
          <ProjectsSection
            key={key}
            step={step}
            items={cvData.projects}
            onChange={(projects) =>
              setCvData((prev) => ({ ...prev, projects }))
            }
            cardControls={controls}
          />
        );
      case "education":
        return (
          <EducationSection
            key={key}
            step={step}
            items={cvData.education}
            onChange={(education) =>
              setCvData((prev) => ({ ...prev, education }))
            }
            cardControls={controls}
          />
        );
    }
  }

  function renderCustomSection(id: string) {
    const section = cvData.customSections.find((s) => s.id === id);
    if (!section) return null;
    const index = sectionOrder.findIndex(
      (entry) => typeof entry !== "string" && entry.custom === id
    );
    return (
      <CustomSectionCard
        key={id}
        section={section}
        step={index + 3}
        cardControls={customControlsFor(id)}
        onChange={(next) => updateCustomSection(id, next)}
        onRemove={() => removeCustomSection(id)}
      />
    );
  }

  function handleSave() {
    setStatus("saving");
    setError(null);

    startTransition(async () => {
      const result = await saveProfile({ accentColor: color, cvData });
      if (result?.error) {
        setStatus("error");
        setError(result.error);
      } else {
        setStatus("saved");
        router.refresh();
        try {
          const channel = new BroadcastChannel("lnkbox:cv-updated");
          channel.postMessage({ type: "cv-updated" });
          channel.close();
        } catch {
          // BroadcastChannel unavailable — pageshow/bfcache covers the rest
        }
      }
    });
  }

  return (
    <>
      {username ? (
        <OwnerActionsBar
          username={username}
          cv={cvData}
          isPro={isPro}
          mode="editor"
          onPdfSettingsSaved={(pdfSettings) =>
            setCvData((current) => ({ ...current, pdfSettings }))
          }
        />
      ) : null}
      <div className="flex flex-col gap-8 pb-28">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-stone-500 dark:text-stone-400">
            Public username
          </p>
          <p className="mt-1 font-medium text-stone-900 dark:text-stone-100">
            {username ? `/p/${username}` : "—"}
          </p>
        </div>

        <AccentColorPicker step={1} value={color} onChange={setColor} />

        <ProfileSection
          step={2}
          value={cvData.profile}
          onChange={updateProfile}
          accentColor={color}
        />

        {sectionOrder.map((entry) =>
          typeof entry === "string"
            ? renderBodySection(entry)
            : renderCustomSection(entry.custom)
        )}

        <Card className="flex flex-col gap-5 p-6">
          <div>
            <h3 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              Add section
            </h3>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              Add a new box to your CV.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {["Certifications", "Awards", "Volunteer", "Interests"].map(
              (preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => addCustomSection(preset)}
                  className="rounded-md border border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-600 transition-colors hover:border-stone-500 hover:text-stone-900 dark:border-stone-700 dark:text-stone-400 dark:hover:border-stone-500 dark:hover:text-stone-100"
                >
                  {preset}
                </button>
              )
            )}
          </div>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Field label="Or custom title">
                <Input
                  value={newSectionTitle}
                  onChange={(e) => setNewSectionTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCustomSection();
                    }
                  }}
                  placeholder="e.g. Publications"
                />
              </Field>
            </div>
            <Button
              type="button"
              accentColor={color}
              onClick={handleAddCustomSection}
            >
              Add section
            </Button>
          </div>
        </Card>

        <div className="fixed inset-x-0 bottom-0 border-t border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-6 py-3">
            <div>
              {status === "saving" && (
                <span className="text-sm text-stone-500 dark:text-stone-400">Saving…</span>
              )}
              {status === "saved" && (
                <span className="text-sm text-green-700 dark:text-green-400">Saved ✓</span>
              )}
              {status === "error" && (
                <span className="text-sm text-red-600 dark:text-red-400">{error}</span>
              )}
            </div>
            <Button
              type="button"
              accentColor={color}
              onClick={handleSave}
              disabled={isPending}
            >
              {isPending ? "Saving…" : "Save CV"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
