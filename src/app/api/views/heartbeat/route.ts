import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TOKEN_RE = /^[0-9a-f]{64}$/i;
const MAX_DURATION_SECONDS = 86400;
const CLOCK_MARGIN_SECONDS = 5;

interface ViewTiming {
  duration_seconds: number;
  created_at: string;
  last_heartbeat_at: string;
}

export async function POST(request: Request) {
  const secret = process.env.VIEW_IP_HASH_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "View tracking is unavailable." },
      { status: 503 }
    );
  }

  let viewId: unknown;
  let heartbeatToken: unknown;
  let durationSeconds: unknown;
  try {
    const body = await request.json();
    viewId = body?.viewId;
    heartbeatToken = body?.heartbeatToken;
    durationSeconds = body?.durationSeconds;
  } catch {
    return new NextResponse(null, { status: 400 });
  }

  if (
    typeof viewId !== "string" ||
    !UUID_RE.test(viewId) ||
    typeof heartbeatToken !== "string" ||
    !TOKEN_RE.test(heartbeatToken) ||
    typeof durationSeconds !== "number" ||
    !Number.isInteger(durationSeconds) ||
    durationSeconds < 0 ||
    durationSeconds > MAX_DURATION_SECONDS
  ) {
    return new NextResponse(null, { status: 400 });
  }

  const expectedToken = createHmac("sha256", secret).update(viewId).digest();
  const suppliedToken = Buffer.from(heartbeatToken, "hex");
  if (
    suppliedToken.length !== expectedToken.length ||
    !timingSafeEqual(suppliedToken, expectedToken)
  ) {
    return new NextResponse(null, { status: 401 });
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("views")
      .select("duration_seconds, created_at, last_heartbeat_at")
      .eq("id", viewId)
      .maybeSingle();

    if (error || !data) {
      return new NextResponse(null, { status: error ? 500 : 404 });
    }

    const view = data as ViewTiming;
    const now = Date.now();
    const createdAt = Date.parse(view.created_at);
    const lastHeartbeatAt = Date.parse(view.last_heartbeat_at);
    if (!Number.isFinite(createdAt) || !Number.isFinite(lastHeartbeatAt)) {
      return new NextResponse(null, { status: 500 });
    }

    const elapsedSinceHeartbeat = Math.max(
      0,
      Math.floor((now - lastHeartbeatAt) / 1000)
    );
    const elapsedSinceCreation = Math.max(0, Math.floor((now - createdAt) / 1000));
    const maxAllowed = Math.min(
      MAX_DURATION_SECONDS,
      view.duration_seconds + elapsedSinceHeartbeat + CLOCK_MARGIN_SECONDS,
      elapsedSinceCreation + CLOCK_MARGIN_SECONDS
    );
    const nextDuration = Math.min(durationSeconds, maxAllowed);

    if (nextDuration < view.duration_seconds) {
      return new NextResponse(null, { status: 204 });
    }

    const { data: updated, error: updateError } = await admin
      .from("views")
      .update({
        duration_seconds: nextDuration,
        last_heartbeat_at: new Date(now).toISOString(),
      })
      .eq("id", viewId)
      .eq("duration_seconds", view.duration_seconds)
      .eq("last_heartbeat_at", view.last_heartbeat_at)
      .select("id")
      .maybeSingle();

    if (updateError) {
      return new NextResponse(null, { status: 500 });
    }
    if (!updated) {
      return new NextResponse(null, { status: 409 });
    }
  } catch {
    return NextResponse.json(
      { error: "View tracking is unavailable." },
      { status: 503 }
    );
  }

  return new NextResponse(null, { status: 204 });
}
