"use client";

import { useEffect, useRef } from "react";

/**
 * Fires a single POST to /api/views/track when the public CV page is shown
 * to a visitor. Renders nothing. One-shot per page load.
 */
export function ViewTracker({ profileId }: { profileId: string }) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    fetch("/api/views/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId }),
    }).catch(() => {
      // Tracking is best-effort — never surface errors to the visitor.
    });
  }, [profileId]);

  return null;
}
