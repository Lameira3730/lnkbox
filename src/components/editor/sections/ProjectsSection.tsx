"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useItemList, newId } from "../useItemList";
import { Field, ItemCard, AddButton } from "../ui";
import { SectionCard, type SectionControls } from "../SectionCard";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import type { ProjectItem } from "@/types/database";

interface ProjectsSectionProps {
  items: ProjectItem[];
  onChange: (items: ProjectItem[]) => void;
  step?: number;
  cardControls?: SectionControls;
}

function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  // git@github.com:owner/repo.git
  let match = trimmed.match(/^git@github\.com:([^/]+)\/([^/]+?)(?:\.git)?$/);
  if (match) return { owner: match[1], repo: match[2] };

  // https://github.com/owner/repo or github.com/owner/repo
  match = trimmed.match(
    /^(?:https?:\/\/)?github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/
  );
  if (match) return { owner: match[1], repo: match[2] };

  return null;
}

async function fetchGithubRepo(
  owner: string,
  repo: string,
  errors: { notFound: string; requestFailed: string }
): Promise<{ description: string; languages: string[] }> {
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
  if (!res.ok) {
    throw new Error(
      res.status === 404 ? errors.notFound : errors.requestFailed
    );
  }
  const data = await res.json();

  let languages: string[] = [];
  try {
    const langsRes = await fetch(data.languages_url);
    if (langsRes.ok) {
      const langs = (await langsRes.json()) as Record<string, number>;
      languages = Object.entries(langs)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name]) => name);
    }
  } catch {
    // ignore — fall back to the primary language below
  }
  if (languages.length === 0 && data.language) languages = [data.language];

  return { description: data.description ?? "", languages };
}

export function ProjectsSection({
  items,
  onChange,
  step,
  cardControls,
}: ProjectsSectionProps) {
  const t = useTranslations("Editor.sections.projects");
  const { items: list, add, update, remove, move } = useItemList(
    items,
    onChange
  );
  const [fetchingId, setFetchingId] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<{
    id: string;
    message: string;
  } | null>(null);
  // Raw text buffer per project so typing spaces/commas is not swallowed
  // by the live parsing of the derived value.
  const [techDrafts, setTechDrafts] = useState<Record<string, string>>({});

  async function handleFetch(
    item: ProjectItem,
    github: { owner: string; repo: string }
  ) {
    setFetchingId(item.id);
    setFetchError(null);
    try {
      const { description, languages } = await fetchGithubRepo(
        github.owner,
        github.repo,
        {
          notFound: t("repositoryNotFound"),
          requestFailed: t("githubError"),
        }
      );
      update(item.id, {
        name: item.name || github.repo,
        description: description || item.description,
        tech: languages,
      });
      setTechDrafts((prev) => ({ ...prev, [item.id]: languages.join(", ") }));
    } catch (err) {
      setFetchError({
        id: item.id,
        message: err instanceof Error ? err.message : t("githubError"),
      });
    } finally {
      setFetchingId(null);
    }
  }

  return (
    <SectionCard
      step={step}
      title={t("title")}
      description={t("description")}
      {...(cardControls ?? {})}
    >
      {list.map((item, index) => {
        const github = parseGitHubUrl(item.url ?? "");
        return (
          <ItemCard
            key={item.id}
            title={item.name || t("newItem")}
            index={index}
            total={list.length}
            onRemove={() => remove(item.id)}
            onMove={(direction) => move(item.id, direction)}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={t("name")}>
                <Input
                  value={item.name}
                  onChange={(e) => update(item.id, { name: e.target.value })}
                  placeholder={t("namePlaceholder")}
                />
              </Field>
              <Field label={t("url")}>
                <Input
                  value={item.url ?? ""}
                  onChange={(e) => update(item.id, { url: e.target.value })}
                  placeholder={t("urlPlaceholder")}
                />
                {github && (
                  <button
                    type="button"
                    onClick={() => handleFetch(item, github)}
                    disabled={fetchingId === item.id}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:border-stone-500 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-700 dark:text-stone-400 dark:hover:border-stone-500 dark:hover:text-stone-100"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {fetchingId === item.id ? t("fetching") : t("fetchGithub")}
                  </button>
                )}
                {fetchError?.id === item.id && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {fetchError.message}
                  </p>
                )}
              </Field>
              <Field label={t("itemDescription")}>
                <Textarea
                  value={item.description ?? ""}
                  onChange={(e) =>
                    update(item.id, { description: e.target.value })
                  }
                  rows={3}
                  placeholder={t("descriptionPlaceholder")}
                />
              </Field>
              <Field label={t("technologies")}>
                <Input
                  value={techDrafts[item.id] ?? item.tech?.join(", ") ?? ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    setTechDrafts((prev) => ({
                      ...prev,
                      [item.id]: value,
                    }));
                    update(item.id, {
                      tech: value
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean),
                    });
                  }}
                  placeholder={t("technologiesPlaceholder")}
                />
              </Field>
            </div>
          </ItemCard>
        );
      })}
      <AddButton onClick={() => add({ id: newId(), name: "" })}>
        {t("add")}
      </AddButton>
    </SectionCard>
  );
}
