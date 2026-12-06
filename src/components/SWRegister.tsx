"use client";

import { useEffect } from "react";
import { WORKOUTS } from "@/data/program";

export default function SWRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => {
        // animations are drawn in code, so caching the pages is enough for offline use
        const urls = ["/library", ...WORKOUTS.flatMap((w) => [`/workout/${w.id}`, `/workout/${w.id}/play`])];
        reg.active?.postMessage({ type: "precache", urls });
      })
      .catch(() => {});
  }, []);
  return null;
}
