"use client";

import { useEffect } from "react";
import { EXERCISES, media, thumb } from "@/lib/session";
import { WORKOUTS } from "@/data/program";

export default function SWRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => {
        // download every animation + workout page once so the whole plan works offline
        const urls = [
          ...EXERCISES.flatMap((e) => [media(e.id), thumb(e.id)]),
          ...WORKOUTS.flatMap((w) => [`/workout/${w.id}`, `/workout/${w.id}/play`]),
        ];
        reg.active?.postMessage({ type: "precache", urls });
      })
      .catch(() => {});
  }, []);
  return null;
}
