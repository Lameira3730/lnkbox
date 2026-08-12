/**
 * A Pro account is active when is_pro is true and, when a pro_expires_at is
 * set, it has not passed yet. A null pro_expires_at means a lifetime license;
 * a date means paid access until then (monthly subscription).
 */
export function isProActive(profile?: {
  is_pro?: boolean | null;
  pro_expires_at?: string | null;
} | null): boolean {
  if (!profile?.is_pro) return false;
  if (!profile.pro_expires_at) return true;
  return new Date(profile.pro_expires_at).getTime() > Date.now();
}
