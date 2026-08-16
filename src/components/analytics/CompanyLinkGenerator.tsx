"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

interface CompanyLinkGeneratorProps {
  username: string;
  accent: string;
  locale: string;
}

export function CompanyLinkGenerator({
  username,
  accent,
  locale,
}: CompanyLinkGeneratorProps) {
  const t = useTranslations("Analytics.companyLink");
  const [company, setCompany] = useState("");
  const [copied, setCopied] = useState(false);
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const [baseUrl, setBaseUrl] = useState(configuredSiteUrl ?? "");

  useEffect(() => {
    if (!configuredSiteUrl) setBaseUrl(window.location.origin);
  }, [configuredSiteUrl]);
  const link = useMemo(() => {
    if (!baseUrl) return "";
    const url = new URL(
      `/${locale}/p/${encodeURIComponent(username)}`,
      baseUrl
    );
    const normalizedCompany = company.trim().replace(/\s+/g, " ").slice(0, 100);
    if (normalizedCompany) url.searchParams.set("ref", normalizedCompany);
    return url.toString();
  }, [baseUrl, company, locale, username]);

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="border-l-2 pl-4" style={{ borderLeftColor: accent }}>
        <h2 className="font-serif text-lg text-stone-900 dark:text-stone-100">
          {t("title")}
        </h2>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          {t("description")}
        </p>
      </div>
      <label className="mt-5 block font-mono text-[11px] uppercase tracking-widest text-stone-500 dark:text-stone-400">
        {t("company")}
        <Input
          className="mt-2 font-sans normal-case tracking-normal"
          value={company}
          maxLength={100}
          placeholder={t("placeholder")}
          onChange={(event) => {
            setCompany(event.target.value);
            setCopied(false);
          }}
        />
      </label>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Input
          readOnly
          value={link}
          aria-label={t("generatedLinkLabel")}
          className="font-mono text-xs"
        />
        <Button
          onClick={copy}
          disabled={!link}
          accentColor={accent}
          className="shrink-0"
        >
          {copied ? t("copied") : t("copy")}
        </Button>
      </div>
    </Card>
  );
}
