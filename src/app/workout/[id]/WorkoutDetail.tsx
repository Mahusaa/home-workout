"use client";

import Link from "next/link";
import { LEVELS, WEEK, getWorkout, type Level } from "@/data/program";
import { buildSteps, estimate, kcal, mainBlocks, repLabel, resolveWorkout, roundsFor, setsLabel, type Item } from "@/lib/session";
import Figure from "@/components/Figure";
import { daysOf, updateSettings, useStore } from "@/lib/store";
import { BackLink, EquipBadge, Segmented, Toggle } from "@/components/ui";
import { IconBack, IconClock, IconFlame, IconPlay, IconSwap } from "@/components/icons";

function Row({ item, n, sets, tag }: { item: Item; n: number | string; sets?: number; tag?: boolean }) {
  return (
    <Link href={`/library/${item.ex.id}`} className="tap flex items-center gap-3 py-2.5">
      <div className="relative h-[60px] w-[90px] shrink-0 overflow-hidden rounded-[14px] bg-white">
        <Figure id={item.ex.id} className="h-full w-full" />
        <span className={`absolute top-1 left-1 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold text-white ${tag ? "bg-accent" : "bg-black/55"}`}>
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

function Section({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mt-5 px-5">
      <p className="section-label mb-1.5 px-1">{label}</p>
      {hint && <p className="text-muted mb-2 px-1 text-[13px]">{hint}</p>}
      <div className="glass divide-y divide-[var(--color-line)] px-3">{children}</div>
    </section>
  );
}

export default function WorkoutDetail({ id }: { id: string }) {
  const w = getWorkout(id)!;
  const { settings } = useStore();
  const steps = buildSteps(w, settings.level, settings.hasDumbbells, settings.rest ?? undefined);
  const { minutes } = estimate(steps);
  const r = resolveWorkout(w, settings.level, settings.hasDumbbells);
  const rounds = roundsFor(w, settings.level);
  const eq = w.equipment === "dumbbell" && !settings.hasDumbbells ? "none" : w.equipment;

  return (
    <main className="pb-tabbar">
      {/* hero */}
      <div className="relative">
        <div className="aspect-[3/2] w-full overflow-hidden bg-white">
          <Figure id={r.main[0].ex.id} className="h-full w-full" />
        </div>
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(180deg, rgba(255,255,255,.0) 75%, #f4f5fa 100%)" }}
        />
        <BackLink
          href="/plan"
          aria-label="Back"
          className="glass-strong tap absolute grid h-10 w-10 place-items-center rounded-full"
          style={{ top: "calc(var(--safe-top) + 12px)", left: 16 }}
        >
          <IconBack size={20} />
        </BackLink>
      </div>

      <section className="relative -mt-2 px-5">
        <p className="section-label">{daysOf(settings, w.id).map((d) => WEEK[d]).join(" · ") || "Not scheduled"}</p>
        <h1 className="large-title">{w.title}</h1>
        <p className="text-muted mt-1 text-[15px]">{w.focus}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <EquipBadge eq={eq} swapped={eq !== w.equipment} />
          <span className="pill">
            <IconClock size={13} /> ~{minutes} min total
          </span>
          <span className="pill">
            <IconFlame size={13} /> ~{kcal(minutes, w.style, settings.bodyKg)} kcal
          </span>
          <span className="pill">{w.style === "hiit" ? `${rounds} rounds` : w.blocks ? `Supersets · ${rounds} rounds` : `${rounds} sets`}</span>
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
      <Section label="Warm-up">
        {r.warmup.map((it, i) => (
          <Row key={it.ex.id + i} item={it} n={i + 1} />
        ))}
      </Section>

      {w.style === "hiit" ? (
        <Section label={`Circuit · ${rounds} rounds`} hint="All moves back to back, short rest, repeat">
          {r.main.map((it, i) => (
            <Row key={it.ex.id + i} item={it} n={r.warmup.length + i + 1} />
          ))}
        </Section>
      ) : (
        <section className="mt-5 px-5">
          <p className="section-label mb-1.5 px-1">Workout</p>
          {w.blocks && (
            <p className="text-muted mb-2 px-1 text-[13px]">Do the pair back to back, rest, repeat {rounds}×. Then the next pair.</p>
          )}
          <div className="flex flex-col gap-3">
            {mainBlocks(w, settings.level, settings.hasDumbbells).map((b, bi) => (
              <div key={bi} className="glass px-3 pt-2">
                {b.label && (
                  <div className="flex items-center justify-between px-1 pt-1">
                    <p className="text-accent text-[13px] font-bold tracking-wide uppercase">{b.label}</p>
                    <p className="text-muted text-[12px] font-semibold">{rounds} rounds</p>
                  </div>
                )}
                <div className="divide-y divide-[var(--color-line)]">
                  {b.items.map((it, j) =>
                    b.label ? (
                      <Row key={it.ex.id + j} item={it} n={`${b.label.slice(-1)}${j + 1}`} tag />
                    ) : (
                      <Row key={it.ex.id + j} item={it} n={b.label ?? "•"} sets={rounds} />
                    ),
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <Section label="Cool-down">
        {r.cooldown.map((it, i) => (
          <Row key={it.ex.id + i} item={it} n={i + 1} />
        ))}
      </Section>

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
