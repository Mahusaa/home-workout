"use client";

import Link from "next/link";
import { LEVELS, WEEK, getWorkout, photoOf, type Level } from "@/data/program";
import { useState } from "react";
import { alternativesFor, buildSteps, estimate, getExercise, kcal, mainBlocks, repLabel, resolveWorkout, restFor, roundsFor, setsLabel, slotKey, SWITCH_SECS, TIMING, type Item } from "@/lib/session";
import Figure from "@/components/Figure";
import { daysOf, updateSettings, useStore } from "@/lib/store";
import { BackLink, EquipBadge } from "@/components/ui";
import { IconBack, IconClock, IconFlame, IconPlay, IconSwap } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cardClass } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";

function Row({ item, n, sets, tag, onChange }: { item: Item; n: number | string; sets?: number; tag?: boolean; onChange?: () => void }) {
  return (
    <div className="flex items-center gap-2">
    <Link href={`/library/${item.ex.id}`} className="tap flex min-w-0 flex-1 items-center gap-3 py-2.5">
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
          {item.custom && <span className="text-accent ml-1.5">· your pick</span>}
        </p>
      </div>
    </Link>
    {onChange && (
      <Button variant="secondary" size="sm" onClick={onChange} className="text-primary rounded-full">
        Change
      </Button>
    )}
    </div>
  );
}

/** pick another exercise for one workout slot */
function ChangeSheet({ current, original, hasDumbbells, onPick, onClose }: { current: Item; original: string; hasDumbbells: boolean; onPick: (id: string | null) => void; onClose: () => void }) {
  const orig = getExercise(original);
  const list = alternativesFor(orig, hasDumbbells).filter((e) => e.id !== current.ex.id);
  return (
    <Drawer open onOpenChange={(o) => !o && onClose()}>
      <DrawerContent>
        <DrawerHeader>
          <div className="flex items-center justify-between">
            <DrawerTitle>Change exercise</DrawerTitle>
            <DrawerClose asChild>
              <Button variant="ghost" size="sm" className="text-primary">
                Cancel
              </Button>
            </DrawerClose>
          </div>
          <DrawerDescription>
            Instead of {current.ex.name} · same muscles · {current.secs ? `${current.secs}s` : `${current.reps} reps`}
          </DrawerDescription>
        </DrawerHeader>
        <div className="overflow-y-auto px-5" style={{ paddingBottom: "calc(var(--safe-bottom) + 20px)" }}>
        {current.custom && (
          <button onClick={() => onPick(null)} className={cn(cardClass, "tap mb-3 flex w-full items-center gap-3 p-2.5 text-left")}>
            <Figure id={orig.id} className="h-[52px] w-[78px] shrink-0 overflow-hidden rounded-[12px]" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold">{orig.name}</p>
              <p className="text-muted text-[12px]">Back to the original</p>
            </div>
          </button>
        )}
        <Card className="divide-y px-2.5">
          {list.map((e) => (
            <button key={e.id} onClick={() => onPick(e.id)} className="tap flex w-full items-center gap-3 py-2.5 text-left">
              <Figure id={e.id} className="h-[52px] w-[78px] shrink-0 overflow-hidden rounded-[12px]" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold">{e.name}</p>
                <p className="text-muted truncate text-[12px]">
                  {e.equipment === "dumbbell" ? "Dumbbell" : "No equipment"} · {e.muscles.join(", ")}
                </p>
              </div>
            </button>
          ))}
          {list.length === 0 && <p className="text-muted py-4 text-center text-[14px]">No alternatives for this one</p>}
        </Card>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

/** the pause between two rows: switch inside a superset, or rest after a round */
function Gap({ text, rest }: { text: string; rest?: boolean }) {
  return (
    <p className={`flex items-center gap-2 py-1.5 pl-[38px] text-[12px] font-semibold ${rest ? "text-[#1f9d47]" : "text-muted"}`}>
      <span className="h-3 border-l-2 border-dashed border-current opacity-50" />
      {text}
    </p>
  );
}

function Section({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mt-5 px-5">
      <p className="section-label mb-1.5 px-1">{label}</p>
      {hint && <p className="text-muted mb-2 px-1 text-[13px]">{hint}</p>}
      <Card className="divide-y px-3">{children}</Card>
    </section>
  );
}

export default function WorkoutDetail({ id }: { id: string }) {
  const w = getWorkout(id)!;
  const { settings } = useStore();
  const [changing, setChanging] = useState<number | null>(null);
  const swaps = settings.swaps ?? {};
  const steps = buildSteps(w, settings.level, settings.hasDumbbells, settings.rest ?? undefined, swaps);
  const { minutes } = estimate(steps, settings.repSpeed);
  const rest = restFor(w, settings.level, settings.rest ?? undefined);
  const r = resolveWorkout(w, settings.level, settings.hasDumbbells, swaps);
  const pick = (i: number, id: string | null) => {
    const next = { ...swaps };
    if (id) next[slotKey(w.id, i)] = id;
    else delete next[slotKey(w.id, i)];
    updateSettings({ swaps: next });
    setChanging(null);
  };
  /** the exercise the plan would use in this slot without your pick */
  const originalOf = (i: number) => resolveWorkout(w, settings.level, settings.hasDumbbells).main[i].ex.id;
  const rounds = roundsFor(w, settings.level);
  const eq = w.equipment === "dumbbell" && !settings.hasDumbbells ? "none" : w.equipment;

  return (
    <main className="pb-tabbar">
      {/* hero */}
      <div className="relative">
        <div className="aspect-[3/2] w-full overflow-hidden bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoOf(w.id)} alt="" className="h-full w-full object-cover" width={1000} height={667} />
        </div>
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(180deg, rgba(255,255,255,0) 55%, #ffffff 100%)" }}
        />
        <Button asChild variant="outline" size="icon" className="absolute rounded-full bg-white/90 backdrop-blur" style={{ top: "calc(var(--safe-top) + 12px)", left: 16 }}>
          <BackLink href="/plan" aria-label="Back">
            <IconBack size={20} />
          </BackLink>
        </Button>
      </div>

      <section className="relative -mt-2 px-5">
        <p className="section-label">{daysOf(settings, w.id).map((d) => WEEK[d]).join(" · ") || "Not scheduled"}</p>
        <h1 className="large-title">{w.title}</h1>
        <p className="text-muted mt-1 text-[15px]">{w.focus}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <EquipBadge eq={eq} swapped={eq !== w.equipment} />
          <Badge variant="secondary">
            <IconClock size={13} /> ~{minutes} min total
          </Badge>
          <Badge variant="secondary">
            <IconFlame size={13} /> ~{kcal(minutes, w.style, settings.bodyKg)} kcal
          </Badge>
          <Badge variant="secondary">{w.style === "hiit" ? `${rounds} rounds` : w.blocks ? `Supersets · ${rounds} rounds` : `${rounds} sets`}</Badge>
        </div>
      </section>

      {/* quick settings */}
      <section className="mt-5 px-5">
        <Card className="flex flex-col gap-3 p-4">
          <Tabs value={settings.level} onValueChange={(v) => updateSettings({ level: v as Level })}>
  <TabsList className="w-full">
    {(Object.keys(LEVELS) as Level[]).map((k) => (
      <TabsTrigger key={k} value={k}>
        {LEVELS[k].label}
      </TabsTrigger>
    ))}
  </TabsList>
</Tabs>
          {w.equipment === "dumbbell" && (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[15px] font-semibold">I have dumbbells</p>
                <p className="text-muted text-[12px]">Off = bodyweight swaps for every dumbbell move</p>
              </div>
              <Switch
                aria-label="I have dumbbells"
                checked={settings.hasDumbbells}
                onCheckedChange={(hasDumbbells) => updateSettings({ hasDumbbells })}
              />
            </div>
          )}
        </Card>
      </section>

      {/* list */}
      <Section label="Warm-up">
        {r.warmup.map((it, i) => (
          <Row key={it.ex.id + i} item={it} n={i + 1} />
        ))}
      </Section>

      {w.style === "hiit" ? (
        <Section label={`Circuit · ${rounds} rounds`} hint={`${rest}s rest after every move · repeat the circuit ${rounds}×`}>
          {r.main.map((it, i) => (
            <Row key={it.ex.id + i} item={it} n={r.warmup.length + i + 1} onChange={() => setChanging(i)} />
          ))}
        </Section>
      ) : (
        <section className="mt-5 px-5">
          <p className="section-label mb-1.5 px-1">Workout</p>
          {w.blocks && (
            <p className="text-muted mb-2 px-1 text-[13px]">
              Do the pair back to back ({SWITCH_SECS}s to switch), rest {rest}s, repeat {rounds}×. Then the next pair.
              {r.main.some((it) => it.side) && ` One-sided moves: left side first, ${TIMING.switchSides}s, then right.`}
            </p>
          )}
          <div className="flex flex-col gap-3">
            {mainBlocks(w, settings.level, settings.hasDumbbells, swaps).map((b, bi) => (
              <Card key={bi} className="px-3 pt-2">
                {b.label && (
                  <div className="flex items-center justify-between px-1 pt-1">
                    <p className="text-accent text-[13px] font-bold tracking-wide uppercase">{b.label}</p>
                    <p className="text-muted text-[12px] font-semibold">{rounds} rounds</p>
                  </div>
                )}
                <div>
                  {b.items.map((it, j) =>
                    b.label ? (
                      <div key={it.ex.id + j}>
                        {j > 0 && <Gap text={`${SWITCH_SECS}s switch — no rest`} />}
                        <Row item={it} n={`${b.label.slice(-1)}${j + 1}`} tag onChange={() => setChanging(b.idx[j])} />
                      </div>
                    ) : (
                      <Row key={it.ex.id + j} item={it} n={b.label ?? "•"} sets={rounds} onChange={() => setChanging(b.idx[j])} />
                    ),
                  )}
                  <Gap text={`Rest ${rest}s after ${b.label ? "each round" : "each set"}`} rest />
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      <Section label="Cool-down">
        {r.cooldown.map((it, i) => (
          <Row key={it.ex.id + i} item={it} n={i + 1} />
        ))}
      </Section>

      {changing !== null && (
        <ChangeSheet
          current={r.main[changing]}
          original={originalOf(changing)}
          hasDumbbells={settings.hasDumbbells}
          onPick={(id) => pick(changing, id)}
          onClose={() => setChanging(null)}
        />
      )}

      {/* sticky start */}
      <div
        className="fixed inset-x-0 z-30 mx-auto w-full max-w-[480px] px-5"
        style={{ bottom: "calc(var(--safe-bottom) + 72px)" }}
      >
        <Button asChild size="xl" className="w-full">
          <Link href={`/workout/${w.id}/play`}>
            <IconPlay size={18} /> Start workout
          </Link>
        </Button>
      </div>
      <div className="h-20" />
    </main>
  );
}
