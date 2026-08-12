"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { headers, cookies } from "next/headers";
import {
  isPdfHexColor,
  isPdfPalette,
  isPdfTemplate,
  mergeCvData,
  normalizePdfSettings,
  type CvData,
  type PdfSettings,
  type SectionOrderEntry,
  type SectionSide,
} from "@/types/database";

async function getSiteUrl() {
  const origin = (await headers()).get("origin");
  return origin ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export async function login(formData: FormData) {
  const supabase = await createClient();

  const email = String(formData.get("email") ?? "").trim();

  if (!email) {
    return { error: "Enter an email address." };
  }

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${await getSiteUrl()}/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { ok: true };
}

export async function loginWithOAuth(provider: "github" | "google") {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${await getSiteUrl()}/callback`,
      // Google shows the account selector again on each login
      // instead of silently reusing the previous account.
      queryParams:
        provider === "google" ? { prompt: "select_account" } : undefined,
    },
  });

  if (error || !data.url) {
    return { error: error?.message ?? "Failed to sign in with the provider." };
  }

  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();

  try {
    // Remote sign-out may fail (network/exception); the local cleanup below
    // is what actually closes the session on this device.
    await supabase.auth.signOut({ scope: "local" });
  } catch {
    // ignore — the session is cleared from cookies below
  }

  const cookieStore = await cookies();
  for (const c of cookieStore.getAll()) {
    if (c.name.startsWith("sb-")) {
      cookieStore.set(c.name, "", { maxAge: 0, path: "/" });
    }
  }

  redirect("/login");
}

export async function saveProfile(input: {
  accentColor: string;
  cvData: CvData;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    return { error: `Invalid session: ${userError.message}` };
  }

  if (!user) {
    return { error: "Not authenticated." };
  }

  const accentColor = /^#[0-9a-fA-F]{6}$/.test(input.accentColor)
    ? input.accentColor
    : "#3b82f6";

  const cvData = mergeCvData(input.cvData);
  const cvName = cvData.profile.fullName.trim();

  const { error } = await supabase
    .from("profiles")
    .update({
      accent_color: accentColor,
      cv_data: cvData,
      // Sync the display name so the account page "Name" row is not blank.
      // `undefined` is omitted by supabase-js, so an empty CV name keeps
      // whatever the signup trigger / OAuth provider stored.
      full_name: cvName || undefined,
    })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  return { ok: true };
}

/**
 * Persists the box layout (order + left/right side per section) chosen in
 * layout mode. Only the ordering fields are touched — the CV content itself
 * is left untouched.
 */
export async function saveLayout(input: {
  sectionOrder: SectionOrderEntry[];
  sectionLayout: Record<string, SectionSide>;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    return { error: `Invalid session: ${userError.message}` };
  }

  if (!user) {
    return { error: "Not authenticated." };
  }

  const { data: profile, error: fetchError } = await supabase
    .from("profiles")
    .select("cv_data")
    .eq("id", user.id)
    .maybeSingle();

  if (fetchError || !profile) {
    return { error: fetchError?.message ?? "Profile not found." };
  }

  const cvData = mergeCvData({
    ...((profile.cv_data ?? {}) as Partial<CvData>),
    sectionOrder: input.sectionOrder,
    sectionLayout: input.sectionLayout,
  });

  const { error } = await supabase
    .from("profiles")
    .update({ cv_data: cvData })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  return { ok: true };
}

export async function savePdfSettings(input: unknown) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { error: "Invalid PDF settings." };
  }

  const candidate = input as Record<string, unknown>;
  if (
    !isPdfTemplate(candidate.template) ||
    !isPdfPalette(candidate.palette) ||
    !isPdfHexColor(candidate.customAccent) ||
    typeof candidate.textSize !== "number" ||
    !Number.isFinite(candidate.textSize) ||
    typeof candidate.includePhoto !== "boolean" ||
    typeof candidate.showLinks !== "boolean"
  ) {
    return { error: "Invalid PDF settings." };
  }

  const settings: PdfSettings = normalizePdfSettings(candidate);
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    return { error: `Invalid session: ${userError.message}` };
  }

  if (!user) {
    return { error: "Not authenticated." };
  }

  const { data: profile, error: fetchError } = await supabase
    .from("profiles")
    .select("cv_data")
    .eq("id", user.id)
    .maybeSingle();

  if (fetchError || !profile) {
    return { error: fetchError?.message ?? "Profile not found." };
  }

  const cvData = mergeCvData(profile.cv_data as Partial<CvData>);
  const { error } = await supabase
    .from("profiles")
    .update({
      cv_data: mergeCvData({ ...cvData, pdfSettings: settings }),
    })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  return { ok: true, settings };
}
