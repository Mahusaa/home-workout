"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { bootSession } from "@/lib/store";

/** validates the session and syncs progress with the server once per app open */
export default function AppBoot() {
  const path = usePathname();
  useEffect(() => {
    if (path === "/login") return;
    void bootSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
