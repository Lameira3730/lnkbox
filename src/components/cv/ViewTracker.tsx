"use client";

import { useEffect, useRef } from "react";

interface TrackingSession {
  viewId: string;
  heartbeatToken: string;
}

export function ViewTracker({
  profileId,
  refCompany,
}: {
  profileId: string;
  refCompany?: string;
}) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;

    let session: TrackingSession | null = null;
    let visibleSince = document.visibilityState === "visible" ? performance.now() : null;
    let visibleMilliseconds = 0;
    let stopped = false;

    const updateVisibleTime = () => {
      if (visibleSince !== null) {
        const now = performance.now();
        visibleMilliseconds += now - visibleSince;
        visibleSince = now;
      }
    };

    const payload = () => {
      if (!session) return null;
      updateVisibleTime();
      return JSON.stringify({
        ...session,
        durationSeconds: Math.min(86400, Math.floor(visibleMilliseconds / 1000)),
      });
    };

    const sendHeartbeat = (body: string, keepalive = false) => {
      fetch("/api/views/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive,
      }).catch(() => {
        // Tracking is best-effort — never surface errors to the visitor.
      });
    };

    const heartbeat = (keepalive = false) => {
      const body = payload();
      if (body) sendHeartbeat(body, keepalive);
    };

    const flushOnExit = () => {
      const body = payload();
      if (!body) return;
      const blob = new Blob([body], { type: "application/json" });
      if (!navigator.sendBeacon?.("/api/views/heartbeat", blob)) {
        sendHeartbeat(body, true);
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        updateVisibleTime();
        visibleSince = null;
        heartbeat(true);
      } else if (visibleSince === null) {
        visibleSince = performance.now();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", flushOnExit);
    window.addEventListener("beforeunload", flushOnExit);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") heartbeat();
    }, 10000);

    fetch("/api/views/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, refCompany }),
    })
      .then(async (response) => {
        if (!response.ok || response.status === 204) return;
        const data = (await response.json()) as Partial<TrackingSession>;
        if (!stopped && data.viewId && data.heartbeatToken) {
          session = {
            viewId: data.viewId,
            heartbeatToken: data.heartbeatToken,
          };
        }
      })
      .catch(() => {
        // Tracking is best-effort — never surface errors to the visitor.
      });

    return () => {
      stopped = true;
      flushOnExit();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", flushOnExit);
      window.removeEventListener("beforeunload", flushOnExit);
    };
  }, [profileId, refCompany]);

  return null;
}
