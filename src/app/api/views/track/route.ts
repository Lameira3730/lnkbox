import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { detectDeviceType, lookupGeo } from "@/lib/geo";

export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Máx. de visualizações por IP (hashed) dentro da janela de 60s. */
const RATE_LIMIT = 10;

/**
 * Registers an anonymized view for a public CV page. The owner's own visits
 * are skipped (both here and client-side). The visitor IP is never stored —
 * only an HMAC-SHA256 hash (ip_hash) that lets us rate-limit without keeping
 * personal data. Fails silently — tracking must never break the page.
 */
export async function POST(request: Request) {
  let profileId: unknown;
  try {
    const body = await request.json();
    profileId = body?.profileId;
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  if (typeof profileId !== "string" || !UUID_RE.test(profileId)) {
    return new NextResponse(null, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user?.id === profileId) {
    return new NextResponse(null, { status: 204 });
  }

  const forwarded = request.headers.get("x-forwarded-for");
  const ip = (forwarded?.split(",")[0] ?? request.headers.get("x-real-ip"))?.trim();
  const userAgent = request.headers.get("user-agent");

  // Nunca guardar o IP em claro: só o hash HMAC-SHA256.
  const secret = process.env.VIEW_IP_HASH_SECRET;
  const ipHash =
    ip && secret ? createHmac("sha256", secret).update(ip).digest("hex") : null;

  // Rate limit: rejeita 429 se o mesmo IP (hashed) já registou >= RATE_LIMIT
  // visualizações na última janela — trava bots/refreshes em loop. Usa a
  // função security definer count_recent_views (o anon não tem SELECT direto).
  // Fail-open: se a função ainda não existir na BD, o tracking continua.
  if (ipHash) {
    const { data, error } = await supabase.rpc("count_recent_views", {
      p_ip_hash: ipHash,
    });
    if (!error && typeof data === "number" && data >= RATE_LIMIT) {
      return new NextResponse(null, { status: 429 });
    }
  }

  const geo = await lookupGeo(ip);

  const { error } = await supabase.from("views").insert({
    profile_id: profileId,
    ip_hash: ipHash,
    user_agent: userAgent ? userAgent.slice(0, 500) : null,
    city: geo.city,
    country: geo.country,
    device_type: detectDeviceType(userAgent),
  });

  if (error) {
    return new NextResponse(null, { status: 500 });
  }
  return new NextResponse(null, { status: 204 });
}
