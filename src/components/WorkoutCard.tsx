"use client";

import Link from "next/link";
import { photoOf, type Workout } from "@/data/program";
import { buildSteps, estimate, kcal } from "@/lib/session";
import { useStore } from "@/lib/store";
import { EquipBadge } from "./ui";
import { IconCheck, IconChevron, IconClock, IconFlame } from "./icons";

export function useWorkoutMeta(w: Workout) {
  const { settings } = useStore();
  const steps = buildSteps(w, settings.level, settings.hasDumbbells, settings.rest ?? undefined, settings.swaps);
  const { minutes } = estimate(steps, settings.repSpeed);
  const eq = w.equipment === "dumbbell" && !settings.hasDumbbells ? "none" : w.equipment;
  const first = steps.find((x) => x.kind === "work" && x.phase === "main");
  const cover = first?.kind === "work" ? first.item.ex.id : w.main[0].ex;
  return { minutes, kcal: kcal(minutes, w.style, settings.bodyKg), eq, swapped: eq !== w.equipment, cover };
}

export function HeroWorkout({ w, done }: { w: Workout; done?: boolean }) {
  const m = useWorkoutMeta(w);
  return (
    <Link href={`/workout/${w.id}`} className="glass tap rise block overflow-hidden">
      <div className="relative aspect-[3/2] w-full overflow-hidden bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photoOf(w.id)} alt="" className="h-full w-full object-cover" width={1000} height={667} />
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(180deg, transparent 55%, rgba(255,255,255,.92) 100%)` }}
        />
        {done && (
          <span className="pill absolute top-3 right-3" style={{ background: "#30d158", color: "white" }}>
            <IconCheck size={13} strokeWidth={3} /> Done
          </span>
        )}
      </div>
      <div className="relative -mt-4 px-5 pb-5">
        <div className="mb-2 flex flex-wrap gap-1.5">
          <EquipBadge eq={m.eq} swapped={m.swapped} />
          {w.style === "hiit" && <span className="pill">HIIT circuit</span>}
        </div>
        <h2 className="text-[26px] leading-tight font-bold tracking-tight">{w.title}</h2>
        <p className="text-muted mt-0.5 text-[15px]">{w.focus}</p>
        <div className="mt-4 flex items-center justify-between">
          <div className="text-ink-2 flex gap-4 text-[14px] font-medium">
            <span className="inline-flex items-center gap-1">
              <IconClock size={16} /> {m.minutes} min
            </span>
            <span className="inline-flex items-center gap-1">
              <IconFlame size={16} /> ~{m.kcal} kcal
            </span>
          </div>
          <span className="btn btn-primary min-h-[42px] px-5 text-[15px]">{done ? "Again" : "Start"}</span>
        </div>
      </div>
    </Link>
  );
}

export function WorkoutRow({ w, label, done, today }: { w: Workout; label: string; done?: boolean; today?: boolean }) {
  const m = useWorkoutMeta(w);
  return (
    <Link href={`/workout/${w.id}`} className="glass tap flex items-center gap-3 p-3">
      <div
        className="grid h-14 w-14 shrink-0 place-items-center rounded-[16px] text-[13px] font-bold text-white"
        style={{ background: done ? "#30d158" : w.tint, boxShadow: `0 6px 16px ${done ? "#30d15855" : w.tint + "55"}` }}
      >
        {done ? <IconCheck size={24} strokeWidth={3} /> : label}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-[17px] font-semibold">{w.title}</p>
          {today && (
            <span className="pill" style={{ background: "rgba(10,132,255,.12)", color: "#0a6cd6" }}>
              Today
            </span>
          )}
        </div>
        <p className="text-muted truncate text-[13px]">
          {m.eq === "dumbbell" ? "Dumbbell" : m.swapped ? "No-dumbbell swap" : "No equipment"} · {m.minutes} min · {w.focus}
        </p>
      </div>
      <IconChevron size={18} className="text-muted shrink-0" />
    </Link>
  );
}
