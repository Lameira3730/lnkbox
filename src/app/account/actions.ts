"use server";

import { createClient } from "@/lib/supabase/server";
import { routing } from "@/i18n/routing";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

/**
 * Uploads the (already cropped on the client) profile photo to the public
 * "cv-assets" bucket at {userId}/photo.jpg (upsert replaces the previous one).
 * Returns the public URL to store in cv_data.profile.photoUrl.
 */
export async function uploadProfilePhoto(formData: FormData) {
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

  const file = formData.get("photo");

  if (!(file instanceof File)) {
    return { error: "No file received." };
  }

  if (!file.type.startsWith("image/")) {
    return { error: "The file is not an image." };
  }

  if (file.size > MAX_SIZE) {
    return { error: "The image must be under 5 MB." };
  }

  const path = `${user.id}/photo.jpg`;

  const { error: uploadError } = await supabase.storage
    .from("cv-assets")
    .upload(path, file, {
      upsert: true,
      contentType: file.type,
      cacheControl: "3600",
    });

  if (uploadError) {
    if (/bucket/i.test(uploadError.message)) {
      return {
        error:
          "Bucket 'cv-assets' does not exist. Run section 5 of schema.sql in the Supabase SQL Editor.",
      };
    }
    return { error: `Upload failed: ${uploadError.message}` };
  }

  const { data } = supabase.storage.from("cv-assets").getPublicUrl(path);

  return { url: data.publicUrl };
}

/**
 * Permanently deletes the signed-in user. The `delete_my_account` database
 * function (section 6 of schema.sql) removes the profile photo from storage
 * and the `auth.users` row — the `on delete cascade` on `profiles.id` then
 * removes the CV row, all in a single transaction.
 */
export async function deleteAccount(localeInput: string) {
  const locale =
    routing.locales.find((candidate) => candidate === localeInput) ??
    routing.defaultLocale;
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

  const { error } = await supabase.rpc("delete_my_account");

  if (error) {
    if (/function|permission denied/i.test(error.message)) {
      return {
        error:
          "Delete failed. Run the 'Delete account' section of schema.sql in the Supabase SQL Editor, then try again.",
      };
    }
    return { error: `Delete failed: ${error.message}` };
  }

  // The auth user is gone; clear the local session (same cleanup as signOut).
  try {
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

  redirect(`/${locale}`);
}
