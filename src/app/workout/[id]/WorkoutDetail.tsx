"use client";

import Link from "next/link";
import { LEVELS, WEEK, getWorkout, type Level } from "@/data/program";
import { buildSteps, estimate, kcal, media, repLabel, resolveWorkout, setsLabel, thumb, type Item } from "@/lib/session";
import { updateSettings, useStore } from "@/lib/store";
import { EquipBadge, Segmented, Toggle } from "@/components/ui";
import { IconBack, IconClock, IconFlame, IconPlay, IconSwap } from "@/components/icons";

function Row({ item, n, sets }: { item: Item; n: number; sets?: number }) {
  return (
    <Link href={`/library/${item.ex.id}`} className="tap flex items-center gap-3 py-2.5">
      <div className="relative h-[60px] w-[90px] shrink-0 overflow-hidden rounded-[14px] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumb(item.ex.id)} alt="" loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute top-1 left-1 grid h-5 min-w-5 place-items-center rounded-full bg-black/55 px-1 text-[11px] font-bold text-white">
          {n}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[16px] font-semibold">{item.ex.name}</p>
        <p className="text-muted text-[13px]">
          {sets ? setsLabel(sets, item) : repLabel(item)}
          {item.swapped && (
            <span className="ml-1.5 inline-flex items-center gap-0.5 text-[#1f9d47]">
              <IconSwap size={12} /> swap
            </span>
          )}
        </p>
      </div>
    </Link>
  );
}

export default function WorkoutDetail({ id }: { id: string }) {
  const w = getWorkout(id)!;
  const { settings } = useStore();
  const L = LEVELS[settings.level];
  const steps = buildSteps(w, settings.level, settings.hasDumbbells, settings.rest ?? undefined);
  const { minutes } = estimate(steps);
  const r = resolveWorkout(w, settings.level, settings.hasDumbbells);
  const rounds = w.style === "hiit" ? Math.max(2, L.sets - 1) : L.sets;
  const eq = w.equipment === "dumbbell" && !settings.hasDumbbells ? "none" : w.equipment;

  return (
    <main className="pb-tabbar">
      {/* hero */}
      <div className="relative">
        <div className="aspect-[3/2] w-full overflow-hidden bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={media(r.main[0].ex.id)} alt="" className="h-full w-full object-cover" />
        </div>
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(180deg, rgba(255,255,255,.0) 50%, #f4f5fa 100%)" }}
        />
        <Link
          href="/plan"
          aria-label="Back"
          className="glass-strong tap absolute grid h-10 w-10 place-items-center rounded-full"
          style={{ top: "calc(var(--safe-top) + 12px)", left: 16 }}
        >
          <IconBack size={20} />
        </Link>
      </div>

      <section className="relative -mt-14 px-5">
        <p className="section-label">{WEEK[w.weekday]}day</p>
        <h1 className="large-title">{w.title}</h1>
        <p className="text-muted mt-1 text-[15px]">{w.focus}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <EquipBadge eq={eq} swapped={eq !== w.equipment} />
          <span className="pill">
            <IconClock size={13} /> {minutes} min
          </span>
          <span className="pill">
            <IconFlame size={13} /> ~{kcal(minutes, w.style, settings.bodyKg)} kcal
          </span>
          <span className="pill">{w.style === "hiit" ? `${rounds} rounds` : `${rounds} sets`}</span>
        </div>
      </section>

      {/* quick settings */}
      <section className="mt-5 px-5">
        <div className="glass flex flex-col gap-3 p-4">
          <Segmented<Level>
            value={settings.level}
            onChange={(level) => updateSettings({ level })}
            options={(Object.keys(LEVELS) as Level[]).map((k) => ({ value: k, label: LEVELS[k].label }))}
          />
          {w.equipment === "dumbbell" && (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[15px] font-semibold">I have dumbbells</p>
                <p className="text-muted text-[12px]">Off = bodyweight swaps for every dumbbell move</p>
              </div>
              <Toggle
                label="I have dumbbells"
                on={settings.hasDumbbells}
                onChange={(hasDumbbells) => updateSettings({ hasDumbbells })}
              />
            </div>
          )}
        </div>
      </section>

      {/* list */}
      {(
        [
          ["Warm-up", r.warmup, undefined],
          [w.style === "hiit" ? `Circuit · ${rounds} rounds` : "Workout", r.main, w.style === "hiit" ? undefined : rounds],
          ["Cool-down", r.cooldown, undefined],
        ] as const
      ).map(([label, items, sets], gi) => (
        <section key={label} className="mt-5 px-5">
          <p className="section-label mb-1.5 px-1">{label}</p>
          <div className="glass divide-y divide-[var(--color-line)] px-3">
            {items.map((it, i) => (
              <Row
                key={it.ex.id + i}
                item={it}
                n={i + 1 + (gi > 0 ? r.warmup.length : 0) + (gi > 1 ? r.main.length : 0)}
                sets={sets}
              />
            ))}
          </div>
        </section>
      ))}

      {/* sticky start */}
      <div
        className="fixed inset-x-0 z-30 mx-auto w-full max-w-[480px] px-5"
        style={{ bottom: "calc(var(--safe-bottom) + 88px)" }}
      >
        <Link href={`/workout/${w.id}/play`} className="btn btn-primary w-full">
          <IconPlay size={18} /> Start workout
        </Link>
      </div>
      <div className="h-20" />
    </main>
  );
}
