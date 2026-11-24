"use client";

import { useEffect } from "react";

// Deliberately minimal (see public/sw.js) — a network-first strategy for
// everything, so the inspector never sees a stale cached checklist by
// mistake. Its only job is to let this app pass installability checks and
// keep its own shell available if a page reload happens mid-signal-drop.
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    window.addEventListener("load", () => {
      void navigator.serviceWorker.register("/sw.js").catch(() => {
        // Non-fatal — the app works fully without the service worker,
        // it just loses the "installable + resilient to a bad reload" bonus.
      });
    });
  }, []);

  return null;
}
