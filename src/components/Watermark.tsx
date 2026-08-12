function buildWatermarkSvg(username: string): string {
  const label = `${username} · lnkbox`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240" viewBox="0 0 360 240"><text x="180" y="120" text-anchor="middle" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-size="14" fill="#78716c" transform="rotate(-28 180 120)">${label}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * Subtle tiled watermark with the profile username, rendered over the public
 * page. Purely cosmetic (pointer-events: none) — its purpose is to make
 * screenshots traceable back to the profile owner. The owner never sees it on
 * their own page; it only applies to the public /p/[username] route.
 */
export function Watermark({ username }: { username: string }) {
  return (
    <div
      aria-hidden
      className="watermark"
      style={{ backgroundImage: `url("${buildWatermarkSvg(username)}")` }}
    />
  );
}
