"use client";

import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/Input";
import { Field } from "@/components/editor/ui";
import { SectionCard } from "@/components/editor/SectionCard";
import { PhotoPicker } from "@/components/editor/PhotoPicker";
import type { ProfileData } from "@/types/database";

interface ProfileSectionProps {
  value: ProfileData;
  onChange: (patch: Partial<ProfileData>) => void;
  step?: number;
  accentColor?: string;
}

export function ProfileSection({
  value,
  onChange,
  step,
  accentColor,
}: ProfileSectionProps) {
  const t = useTranslations("Editor");

  return (
    <SectionCard
      step={step}
      title={t("sections.profile.title")}
      description={t("sections.profile.description")}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label={t("sections.profile.fullName")} className="sm:col-span-2 lg:col-span-2">
          <Input
            value={value.fullName}
            onChange={(e) => onChange({ fullName: e.target.value })}
            placeholder={t("sections.profile.fullNamePlaceholder")}
          />
        </Field>
        <Field label={t("sections.profile.professionalTitle")} className="sm:col-span-2 lg:col-span-1">
          <Input
            value={value.headline}
            onChange={(e) => onChange({ headline: e.target.value })}
            placeholder={t("sections.profile.professionalTitlePlaceholder")}
          />
        </Field>
        <Field label={t("sections.profile.location")} className="sm:col-span-2 lg:col-span-2">
          <Input
            value={value.location}
            onChange={(e) => onChange({ location: e.target.value })}
            placeholder={t("sections.profile.locationPlaceholder")}
          />
        </Field>
        <Field label={t("sections.profile.email")} className="sm:col-span-2 lg:col-span-2">
          <Input
            type="email"
            value={value.email}
            onChange={(e) => onChange({ email: e.target.value })}
            placeholder={t("sections.profile.emailPlaceholder")}
          />
        </Field>
        <Field label={t("sections.profile.phone")} className="sm:col-span-2 lg:col-span-1">
          <Input
            value={value.phone}
            onChange={(e) => onChange({ phone: e.target.value })}
            placeholder={t("sections.profile.phonePlaceholder")}
          />
        </Field>
        <Field label={t("sections.profile.website")} className="sm:col-span-2 lg:col-span-2">
          <Input
            value={value.website}
            onChange={(e) => onChange({ website: e.target.value })}
            placeholder={t("sections.profile.websitePlaceholder")}
          />
        </Field>
        <Field label={t("sections.profile.photo")} className="sm:col-span-2 lg:col-span-1">
          <PhotoPicker
            value={value.photoUrl}
            onChange={(url) => onChange({ photoUrl: url })}
            accentColor={accentColor ?? "#3b82f6"}
          />
        </Field>
      </div>
    </SectionCard>
  );
}
