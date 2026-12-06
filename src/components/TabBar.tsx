"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconCalendar, IconGear, IconGrid, IconToday } from "./icons";

const TABS = [
  { href: "/", label: "Today", Icon: IconToday },
  { href: "/plan", label: "Plan", Icon: IconCalendar },
  { href: "/library", label: "Exercises", Icon: IconGrid },
  { href: "/settings", label: "Settings", Icon: IconGear },
];

export default function TabBar() {
  const path = usePathname();
  if (path.endsWith("/play") || path === "/login" || path.startsWith("/dev")) return null;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[480px] px-4"
      style={{ paddingBottom: "calc(var(--safe-bottom) + 10px)" }}
    >
      <div className="glass-strong flex items-center justify-around rounded-[28px] px-2 py-1.5">
        {TABS.map(({ href, label, Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`tap flex min-w-[64px] flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[11px] font-medium ${
                active ? "text-accent" : "text-muted"
              }`}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={24} strokeWidth={active ? 2.3 : 1.9} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
