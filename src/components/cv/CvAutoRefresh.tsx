"use client";

import { useEffect } from "react";

/**
 * Mantém a página pública do CV fresca:
 * - recarrega quando a página volta do bfcache do browser (ex.: botão "voltar");
 * - recarrega quando o editor (noutra tab) guarda o CV, via BroadcastChannel.
 */
export function CvAutoRefresh() {
  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        window.location.reload();
      }
    }
    function onMessage(event: MessageEvent) {
      if (event.data?.type === "cv-updated") {
        window.location.reload();
      }
    }
    window.addEventListener("pageshow", onPageShow);

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel("lnkbox:cv-updated");
      channel.addEventListener("message", onMessage);
    } catch {
      channel = null;
    }

    return () => {
      window.removeEventListener("pageshow", onPageShow);
      channel?.removeEventListener("message", onMessage);
      channel?.close();
    };
  }, []);

  return null;
}
