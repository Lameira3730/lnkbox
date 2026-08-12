"use client";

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
  return (
    <SectionCard step={step} title="Profile" description="Top information of your CV.">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Full name">
          <Input
            value={value.fullName}
            onChange={(e) => onChange({ fullName: e.target.value })}
            placeholder="Jane Doe"
          />
        </Field>
        <Field label="Professional title">
          <Input
            value={value.headline}
            onChange={(e) => onChange({ headline: e.target.value })}
            placeholder="Software Engineer"
          />
        </Field>
        <Field label="Location">
          <Input
            value={value.location}
            onChange={(e) => onChange({ location: e.target.value })}
            placeholder="Lisbon, Portugal"
          />
        </Field>
        <Field label="Contact email">
          <Input
            type="email"
            value={value.email}
            onChange={(e) => onChange({ email: e.target.value })}
            placeholder="maria@example.com"
          />
        </Field>
        <Field label="Phone">
          <Input
            value={value.phone}
            onChange={(e) => onChange({ phone: e.target.value })}
            placeholder="+1 555 000 0000"
          />
        </Field>
        <Field label="Website">
          <Input
            value={value.website}
            onChange={(e) => onChange({ website: e.target.value })}
            placeholder="https://..."
          />
        </Field>
        <Field label="Profile photo">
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
