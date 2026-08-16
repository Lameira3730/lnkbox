import { createClient } from "@/lib/supabase/server";
import { routing } from "@/i18n/routing";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const localeInput = url.searchParams.get("locale");
  const locale =
    routing.locales.find((candidate) => candidate === localeInput) ??
    routing.defaultLocale;
  const nextInput = url.searchParams.get("next");
  const next =
    nextInput === `/${locale}` || nextInput?.startsWith(`/${locale}/`)
      ? nextInput
      : `/${locale}/account`;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(next, url.origin));
    }
  }

  const loginUrl = new URL(`/${locale}/login`, url.origin);
  loginUrl.searchParams.set("error", "auth");
  return NextResponse.redirect(loginUrl);
}
