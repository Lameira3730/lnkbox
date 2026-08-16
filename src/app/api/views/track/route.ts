import { createHmac, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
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
 * personal data. The client treats failures as best-effort so tracking never
 * breaks the public page.
 */
export async function POST(request: Request) {
  const secret = process.env.VIEW_IP_HASH_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "View tracking is unavailable." },
      { status: 503 }
    );
  }

  let profileId: unknown;
  let refCompany: unknown;
  try {
    const body = await request.json();
    profileId = body?.profileId;
    refCompany = body?.refCompany;
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  if (
    typeof profileId !== "string" ||
    !UUID_RE.test(profileId) ||
    (refCompany != null && typeof refCompany !== "string")
  ) {
    return new NextResponse(null, { status: 400 });
  }

  const normalizedRef =
    typeof refCompany === "string"
      ? refCompany.trim().replace(/\s+/g, " ").slice(0, 100) || null
      : null;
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
  const ipHash = ip
    ? createHmac("sha256", secret).update(ip).digest("hex")
    : null;

  if (ipHash) {
    const { data, error } = await supabase.rpc("count_recent_views", {
      p_ip_hash: ipHash,
    });
    if (!error && typeof data === "number" && data >= RATE_LIMIT) {
      return new NextResponse(null, { status: 429 });
    }
  }

  const geo = await lookupGeo(ip);
  const viewId = randomUUID();
  const heartbeatToken = createHmac("sha256", secret)
    .update(viewId)
    .digest("hex");

  try {
    const admin = createAdminClient();
    const { error } = await admin.from("views").insert({
      id: viewId,
      profile_id: profileId,
      ip_hash: ipHash,
      user_agent: userAgent ? userAgent.slice(0, 500) : null,
      city: geo.city,
      country: geo.country,
      device_type: detectDeviceType(userAgent),
      ref_company: normalizedRef,
      duration_seconds: 0,
      last_heartbeat_at: new Date().toISOString(),
    });

    if (error) {
      return new NextResponse(null, { status: 500 });
    }
  } catch {
    return NextResponse.json(
      { error: "View tracking is unavailable." },
      { status: 503 }
    );
  }

  return NextResponse.json({ viewId, heartbeatToken });
}
