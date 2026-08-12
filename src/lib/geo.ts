/** Best-effort device detection from the visitor's User-Agent header. */
export function detectDeviceType(
  userAgent?: string | null
): "mobile" | "tablet" | "desktop" {
  const ua = (userAgent ?? "").toLowerCase();
  if (
    /ipad|tablet|playbook|silk/.test(ua) ||
    (/android/.test(ua) && !/mobile/.test(ua))
  ) {
    return "tablet";
  }
  if (/mobi|iphone|ipod|blackberry|windows phone/i.test(ua)) {
    return "mobile";
  }
  return "desktop";
}

/** Local/private addresses have no meaningful geo data — skip the lookup. */
function isPrivateIp(ip: string): boolean {
  if (ip === "::1" || ip === "127.0.0.1" || ip === "::ffff:127.0.0.1") {
    return true;
  }
  if (ip.startsWith("10.") || ip.startsWith("192.168.")) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return true;
  if (ip.startsWith("169.254.")) return true;
  return false;
}

export interface GeoInfo {
  city: string | null;
  country: string | null;
}

/**
 * Resolves a visitor IP to an approximate city/country via ipwho.is.
 * Returns nulls on private IPs, failures or timeouts — tracking must never
 * depend on this succeeding.
 */
export async function lookupGeo(ip?: string | null): Promise<GeoInfo> {
  if (!ip || isPrivateIp(ip)) return { city: null, country: null };
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return { city: null, country: null };
    const data = await res.json();
    if (data?.success === false) return { city: null, country: null };
    return {
      city: data?.city ?? null,
      country: data?.country ?? null,
    };
  } catch {
    return { city: null, country: null };
  }
}
