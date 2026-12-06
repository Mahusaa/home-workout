"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { bootSession } from "@/lib/store";

/** validates the session and syncs progress once per app open; counts in-app page views for Back */
export default function AppBoot() {
  const path = usePathname();
  useEffect(() => {
    if (path === "/login") return;
    void bootSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const n = Number(sessionStorage.getItem("hw-nav") ?? 0) + 1;
    sessionStorage.setItem("hw-nav", String(n));
  }, [path]);
  return null;
}
