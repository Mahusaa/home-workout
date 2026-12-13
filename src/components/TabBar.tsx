"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Dumbbell, House, Settings, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: "/", label: "Today", Icon: House },
  { href: "/plan", label: "Plan", Icon: CalendarDays },
  { href: "/library", label: "Exercises", Icon: Dumbbell },
  { href: "/settings", label: "Settings", Icon: Settings },
];

/** Threads-style bottom bar: flat white, icons only, black when active */
export default function TabBar() {
  const path = usePathname();
  if (path.endsWith("/play") || path === "/login" || path.startsWith("/dev")) return null;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[480px] bg-white/90 backdrop-blur-xl"
      style={{ paddingBottom: "var(--safe-bottom)" }}
    >
      <div className="flex h-[60px] items-stretch">
        {TABS.map(({ href, label, Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className="group flex flex-1 items-center justify-center"
            >
              <span
                className={cn(
                  "grid h-11 w-14 place-items-center rounded-xl transition-[color,background-color,transform] group-active:scale-90 group-hover:bg-secondary",
                  active ? "text-foreground" : "text-[#b8b8bd]",
                )}
              >
                <Icon size={27} strokeWidth={active ? 2.6 : 2} />
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
