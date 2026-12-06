"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { IconBack, IconBody, IconDumbbell } from "./icons";
import type { Equipment } from "@/data/program";

/** pages visited inside the app this session (kept by AppBoot) */
export const navDepth = () => (typeof window === "undefined" ? 0 : Number(sessionStorage.getItem("hw-nav") ?? 0));

/** "Back" that returns to wherever you came from; falls back to `href` when opened directly */
export function BackLink({ href, className, children, ...rest }: { href: string; className?: string; children: ReactNode; "aria-label"?: string; style?: React.CSSProperties }) {
  const router = useRouter();
  const go = (e: MouseEvent) => {
    if (navDepth() > 1) {
      e.preventDefault();
      router.back();
    }
  };
  return (
    <Link href={href} onClick={go} className={className} {...rest}>
      {children}
    </Link>
  );
}

export function Header({ title, kicker, back, right }: { title: string; kicker?: string; back?: string; right?: ReactNode }) {
  return (
    <header className="pt-safe px-5 pb-3">
      {back && (
        <BackLink href={back} className="tap -ml-2 mb-1 inline-flex items-center gap-0.5 py-1 pr-2 text-[17px] text-accent">
          <IconBack size={22} />
          Back
        </BackLink>
      )}
      {kicker && <p className="section-label mb-0.5">{kicker}</p>}
      <div className="flex items-end justify-between gap-3">
        <h1 className="large-title">{title}</h1>
        {right}
      </div>
    </header>
  );
}

export function EquipBadge({ eq, swapped }: { eq: Equipment; swapped?: boolean }) {
  if (eq === "dumbbell")
    return (
      <span className="pill" style={{ background: "rgba(10,132,255,.12)", color: "#0a6cd6" }}>
        <IconDumbbell size={13} strokeWidth={2.4} /> Dumbbell
      </span>
    );
  return (
    <span className="pill" style={{ background: "rgba(48,209,88,.14)", color: "#1f9d47" }}>
      <IconBody size={13} strokeWidth={2.4} /> {swapped ? "No-dumbbell swap" : "No equipment"}
    </span>
  );
}

export function Ring({
  value,
  size = 64,
  stroke = 7,
  color = "var(--color-accent)",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(118,118,128,.16)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          style={{ transition: "stroke-dashoffset .6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors ${on ? "bg-good" : "bg-[rgba(120,120,128,.22)]"}`}
    >
      <span
        className="absolute top-[2px] left-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,.15)] transition-transform"
        style={{ transform: on ? "translateX(20px)" : "none" }}
      />
    </button>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex rounded-[12px] bg-[rgba(118,118,128,.12)] p-[3px]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`flex-1 rounded-[9px] px-2 py-1.5 text-[13px] font-semibold transition-all ${
            value === o.value ? "bg-white text-ink shadow-[0_3px_8px_rgba(0,0,0,.08)]" : "text-ink-2"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
