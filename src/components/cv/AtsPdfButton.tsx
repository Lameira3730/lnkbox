"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { FileDown } from "lucide-react";
import { savePdfSettings } from "@/app/auth/actions";
import { ProUpgradeModal } from "@/components/pro/ProUpgradeModal";
import { resolvePdfColors } from "@/lib/pdf-colors";
import {
  DEFAULT_PDF_CUSTOM_ACCENT,
  PDF_PALETTE_OPTIONS,
  PDF_TEMPLATE_METADATA,
  PDF_TEMPLATE_OPTIONS,
  isPdfHexColor,
  normalizePdfSettings,
  type CvData,
  type PdfSettings,
} from "@/types/database";

const AtsPdfPreview = dynamic(
  () => import("./AtsPdfPreview").then((module) => module.AtsPdfPreview),
  { ssr: false }
);

interface AtsPdfButtonProps {
  cv: CvData;
  username: string;
  isPro: boolean;
  compact?: boolean;
  onSettingsSaved?: (settings: PdfSettings) => void;
}

interface PhotoCache {
  url: string;
  source: string | null;
  promise: Promise<string> | null;
}

const fieldsetClass =
  "space-y-2 rounded-md border border-stone-200 p-4 dark:border-stone-700";
const optionClass =
  "flex cursor-pointer items-center gap-2 text-sm text-stone-700 dark:text-stone-300";

function safeFilename(value: string): string {
  const base = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return `${base || "cv"}-ats-cv.pdf`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function loadPhotoAsDataUrl(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Profile photo request failed.");

  const blob = await response.blob();
  if (!blob.type.startsWith("image/")) {
    throw new Error("Profile photo is not a supported image.");
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Profile photo could not be read."));
    };
    reader.onerror = () => reject(new Error("Profile photo could not be read."));
    reader.readAsDataURL(blob);
  });
}

export function AtsPdfButton({
  cv,
  username,
  isPro,
  compact,
  onSettingsSaved,
}: AtsPdfButtonProps) {
  const initialSettings = normalizePdfSettings(cv.pdfSettings);
  const [busy, setBusy] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [savedSettings, setSavedSettings] = useState<PdfSettings>(initialSettings);
  const [draftSettings, setDraftSettings] = useState<PdfSettings>(initialSettings);
  const [customAccentInput, setCustomAccentInput] = useState<string>(initialSettings.customAccent);
  const [error, setError] = useState<string | null>(null);
  const [photoSource, setPhotoSource] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const photoCacheRef = useRef<PhotoCache | null>(null);
  const selectedTemplate = PDF_TEMPLATE_METADATA[draftSettings.template];
  const showTemplateNotice =
    draftSettings.template === "studio-rail" || draftSettings.template === "sidebar";
  const customHexInvalid =
    draftSettings.palette === "custom" && !isPdfHexColor(customAccentInput);
  const validAccent = isPdfHexColor(customAccentInput)
    ? customAccentInput
    : draftSettings.customAccent;
  const customTokens = resolvePdfColors("classic", {
    palette: "custom",
    customAccent: validAccent,
  });
  const customSwatches = [customTokens.ink, customTokens.accent, customTokens.pale];

  useEffect(() => {
    const normalized = normalizePdfSettings(cv.pdfSettings);
    setSavedSettings(normalized);
    if (!configOpen) {
      setDraftSettings(normalized);
      setCustomAccentInput(normalized.customAccent);
    }
  }, [cv.pdfSettings, configOpen]);

  useEffect(() => {
    if (configOpen) cancelRef.current?.focus();
  }, [configOpen]);

  useEffect(() => {
    if (!configOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [configOpen]);

  const ensurePhoto = useCallback(async (): Promise<string> => {
    const url = cv.profile.photoUrl;
    if (!url) throw new Error("Add a profile photo before including it in the PDF.");

    if (photoCacheRef.current?.url !== url) {
      photoCacheRef.current = { url, source: null, promise: null };
      setPhotoSource(null);
    }
    const cache = photoCacheRef.current;
    if (cache.source) return cache.source;
    if (cache.promise) return cache.promise;

    setPhotoLoading(true);
    setPhotoError(null);
    cache.promise = loadPhotoAsDataUrl(url)
      .then((source) => {
        if (photoCacheRef.current?.url === url) {
          photoCacheRef.current.source = source;
          setPhotoSource(source);
        }
        return source;
      })
      .catch((photoLoadError) => {
        if (photoCacheRef.current?.url === url) {
          photoCacheRef.current.promise = null;
          setPhotoError("The profile photo could not be loaded. Disable it or try again.");
        }
        throw photoLoadError;
      })
      .finally(() => {
        if (photoCacheRef.current?.url === url) setPhotoLoading(false);
      });
    return cache.promise;
  }, [cv.profile.photoUrl]);

  useEffect(() => {
    if (configOpen && draftSettings.includePhoto && cv.profile.photoUrl) {
      void ensurePhoto().catch(() => undefined);
    }
  }, [configOpen, draftSettings.includePhoto, cv.profile.photoUrl, ensurePhoto]);

  function openConfig() {
    if (!isPro) {
      setUpgradeOpen(true);
      return;
    }
    const draft = {
      ...savedSettings,
      includePhoto: Boolean(cv.profile.photoUrl) && savedSettings.includePhoto,
    };
    setDraftSettings(draft);
    setCustomAccentInput(draft.customAccent);
    setError(null);
    setPhotoError(null);
    setConfigOpen(true);
  }

  function closeConfig() {
    if (busy) return;
    setDraftSettings(savedSettings);
    setCustomAccentInput(savedSettings.customAccent);
    setConfigOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  }

  function handleCustomAccentChange(next: string) {
    setCustomAccentInput(next);
    if (isPdfHexColor(next)) {
      setDraftSettings((current) => ({ ...current, customAccent: next.toUpperCase() }));
    }
  }

  async function generatePdf() {
    if (customHexInvalid) {
      setError("Enter a valid 6-digit hex colour (e.g. #587184).");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await savePdfSettings(draftSettings);
      if ("error" in result) {
        setError(result.error ?? "Could not save PDF settings.");
        return;
      }

      const normalized = result.settings;
      setSavedSettings(normalized);
      setDraftSettings(normalized);
      onSettingsSaved?.(normalized);

      let resolvedPhotoSource: string | null = null;
      if (normalized.includePhoto) {
        try {
          resolvedPhotoSource = await ensurePhoto();
        } catch {
          setError("The profile photo could not be loaded. Disable it or try again.");
          return;
        }
      }

      const [{ pdf }, { AtsPdfDocument }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("./AtsPdfDocument"),
      ]);
      const blob = await pdf(
        <AtsPdfDocument
          cv={cv}
          username={username}
          settings={normalized}
          photoSource={resolvedPhotoSource}
        />
      ).toBlob();

      downloadBlob(blob, safeFilename(cv.profile.fullName.trim() || username));
      setConfigOpen(false);
      window.setTimeout(() => triggerRef.current?.focus(), 0);
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : "Unable to generate the PDF. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openConfig}
        disabled={busy}
        className={
          compact
            ? "inline-flex items-center gap-1 text-sm font-medium text-stone-500 transition-colors hover:text-stone-900 disabled:opacity-60 dark:text-stone-500 dark:hover:text-stone-100"
            : "inline-flex items-center gap-1.5 rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 disabled:opacity-60 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
        }
      >
        <FileDown className="h-3.5 w-3.5" aria-hidden />
        {busy ? "Preparing…" : "ATS PDF"}
      </button>

      <ProUpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />

      {configOpen ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeConfig();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              closeConfig();
              return;
            }
            if (event.key !== "Tab" || !dialogRef.current) return;
            const focusable = Array.from(
              dialogRef.current.querySelectorAll<HTMLElement>(
                'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
              )
            );
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (!first || !last) {
              event.preventDefault();
              return;
            }
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ats-pdf-title"
            aria-describedby="ats-pdf-description"
            className="flex h-[calc(100vh-2rem)] w-full max-w-7xl flex-col overflow-hidden rounded-lg bg-white shadow-xl dark:bg-stone-900 lg:h-[calc(100vh-3rem)]"
          >
            <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:overflow-hidden">
              <div className="min-h-0 overflow-y-auto p-6">
                <h2 id="ats-pdf-title" className="font-serif text-2xl text-stone-900 dark:text-stone-100">
                  Download ATS PDF
                </h2>
                <p id="ats-pdf-description" className="mt-2 text-sm text-stone-500 dark:text-stone-400">
                  The preview is approximate, final pagination may vary, and parsers may interpret columns in different orders.
                </p>

                <div className="mt-5 space-y-4">
                  <fieldset className={fieldsetClass} disabled={busy}>
                    <legend className="px-1 text-sm font-medium text-stone-900 dark:text-stone-100">
                      Template
                    </legend>
                    <div className="grid grid-cols-2 gap-2">
                      {PDF_TEMPLATE_OPTIONS.map((template) => {
                        const selected = draftSettings.template === template.id;
                        const riskClass = template.ats.risk === "low"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : template.ats.risk === "moderate"
                            ? "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                            : "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300";
                        return (
                          <label
                            key={template.id}
                            className={`relative cursor-pointer rounded-md border p-2.5 transition-colors ${
                              selected
                                ? "border-stone-900 bg-stone-50 dark:border-stone-100 dark:bg-stone-800"
                                : "border-stone-200 hover:border-stone-400 dark:border-stone-700 dark:hover:border-stone-500"
                            }`}
                          >
                            <input
                              type="radio"
                              name="pdf-template"
                              value={template.id}
                              checked={selected}
                              onChange={() => setDraftSettings((current) => ({ ...current, template: template.id }))}
                              className="sr-only"
                            />
                            <span className="flex items-center gap-2">
                              <span className={`h-3 w-3 shrink-0 rounded-sm ${template.swatch}`} aria-hidden />
                              <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">{template.name}</span>
                            </span>
                            <span className={`mt-1.5 inline-flex rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${riskClass}`}>
                              {template.ats.label}
                            </span>
                            <span className="mt-1 block text-[11px] leading-4 text-stone-500 dark:text-stone-400">
                              {template.description}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    {showTemplateNotice ? (
                      <p className="px-0.5 text-[11px] leading-4 text-stone-500 dark:text-stone-400">
                        {selectedTemplate.ats.notice}
                      </p>
                    ) : null}
                  </fieldset>

                  <fieldset className={fieldsetClass} disabled={busy}>
                    <legend className="px-1 text-sm font-medium text-stone-900 dark:text-stone-100">
                      Colour palette
                    </legend>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {PDF_PALETTE_OPTIONS.map((palette) => {
                        const selected = draftSettings.palette === palette.id;
                        const swatches =
                          palette.id === "custom" ? customSwatches : palette.swatches;
                        return (
                          <label
                            key={palette.id}
                            className={`relative cursor-pointer rounded-md border p-2.5 transition-colors ${
                              selected
                                ? "border-stone-900 bg-stone-50 dark:border-stone-100 dark:bg-stone-800"
                                : "border-stone-200 hover:border-stone-400 dark:border-stone-700 dark:hover:border-stone-500"
                            }`}
                          >
                            <input
                              type="radio"
                              name="pdf-palette"
                              value={palette.id}
                              checked={selected}
                              onChange={() =>
                                setDraftSettings((current) => ({ ...current, palette: palette.id }))
                              }
                              className="sr-only"
                            />
                            <span className="flex items-center gap-1">
                              {swatches.map((swatch, index) => (
                                <span
                                  key={index}
                                  className="h-4 w-4 rounded-sm border border-black/10"
                                  style={{ backgroundColor: swatch }}
                                  aria-hidden
                                />
                              ))}
                            </span>
                            <span className="mt-1.5 block text-xs font-semibold text-stone-900 dark:text-stone-100">
                              {palette.name}
                            </span>
                            <span className="mt-1 block text-[11px] leading-4 text-stone-500 dark:text-stone-400">
                              {palette.description}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    {draftSettings.palette === "custom" ? (
                      <div className="space-y-2 px-0.5">
                        <div className="flex items-center gap-2">
                          <label
                            htmlFor="pdf-custom-accent"
                            className="text-xs font-medium text-stone-900 dark:text-stone-100"
                          >
                            Accent colour
                          </label>
                          <input
                            id="pdf-custom-accent"
                            type="color"
                            value={draftSettings.customAccent}
                            onChange={(event) => handleCustomAccentChange(event.target.value)}
                            disabled={busy}
                            className="h-7 w-9 cursor-pointer rounded border border-stone-300 bg-white p-0.5 dark:border-stone-600 dark:bg-stone-800"
                          />
                          <input
                            type="text"
                            value={customAccentInput}
                            placeholder={DEFAULT_PDF_CUSTOM_ACCENT}
                            maxLength={7}
                            spellCheck={false}
                            aria-label="Custom accent colour hex value"
                            aria-invalid={customHexInvalid}
                            onChange={(event) => handleCustomAccentChange(event.target.value)}
                            disabled={busy}
                            className={`w-24 rounded-md border px-2 py-1 text-xs tabular-nums text-stone-900 dark:text-stone-100 ${
                              customHexInvalid
                                ? "border-red-500"
                                : "border-stone-300 dark:border-stone-600"
                            }`}
                          />
                        </div>
                        {customHexInvalid ? (
                          <p role="alert" className="text-[11px] leading-4 text-red-600 dark:text-red-400">
                            Enter a valid 6-digit hex colour, e.g. {DEFAULT_PDF_CUSTOM_ACCENT}.
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </fieldset>

                  <div className="rounded-md border border-stone-200 p-4 dark:border-stone-700">
                    <div className="flex items-center justify-between gap-3">
                      <label htmlFor="pdf-text-size" className="text-sm font-medium text-stone-900 dark:text-stone-100">
                        Text size
                      </label>
                      <output htmlFor="pdf-text-size" className="text-sm tabular-nums text-stone-500 dark:text-stone-400">
                        {draftSettings.textSize.toFixed(1)} pt
                      </output>
                    </div>
                    <input
                      id="pdf-text-size"
                      type="range"
                      min={8.5}
                      max={10.5}
                      step={0.1}
                      value={draftSettings.textSize}
                      aria-valuetext={`${draftSettings.textSize.toFixed(1)} points`}
                      disabled={busy}
                      onChange={(event) => setDraftSettings((current) => ({
                        ...current,
                        textSize: Number(event.target.value),
                      }))}
                      className="mt-3 w-full"
                    />
                  </div>

                  <div className="space-y-3 rounded-md border border-stone-200 p-4 dark:border-stone-700">
                    <label className={optionClass}>
                      <input
                        type="checkbox"
                        checked={draftSettings.showLinks}
                        disabled={busy}
                        onChange={(event) => setDraftSettings((current) => ({
                          ...current,
                          showLinks: event.target.checked,
                        }))}
                      />
                      Show links
                    </label>
                    <label className={optionClass}>
                      <input
                        type="checkbox"
                        checked={draftSettings.includePhoto}
                        disabled={busy || !cv.profile.photoUrl}
                        onChange={(event) => setDraftSettings((current) => ({
                          ...current,
                          includePhoto: event.target.checked,
                        }))}
                      />
                      Include profile photo
                    </label>
                    {!cv.profile.photoUrl ? (
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        Add or crop a photo in the Profile section first.
                      </p>
                    ) : null}
                    {draftSettings.includePhoto && photoLoading ? (
                      <p className="text-xs text-stone-500 dark:text-stone-400">Loading profile photo…</p>
                    ) : null}
                    {photoError ? (
                      <p role="alert" className="text-xs text-red-600 dark:text-red-400">{photoError}</p>
                    ) : null}
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      Photos can reduce ATS compatibility and may be inappropriate in some regions.
                    </p>
                  </div>
                </div>

                {error ? (
                  <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">
                    {error}
                  </p>
                ) : null}
              </div>

              <div className="flex min-h-[28rem] bg-stone-100 p-4 dark:bg-stone-800 lg:min-h-0">
                <AtsPdfPreview
                  cv={cv}
                  username={username}
                  settings={draftSettings}
                  photoSource={draftSettings.includePhoto ? photoSource : null}
                />
              </div>
            </div>

            <div className="flex shrink-0 justify-end gap-3 border-t border-stone-200 bg-white px-6 py-4 dark:border-stone-700 dark:bg-stone-900">
              <button
                ref={cancelRef}
                type="button"
                onClick={closeConfig}
                disabled={busy}
                className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 disabled:opacity-60 dark:border-stone-700 dark:text-stone-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={generatePdf}
                disabled={busy || customHexInvalid}
                className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60 dark:bg-stone-100 dark:text-stone-900"
              >
                {busy ? "Preparing…" : "Download PDF"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
