"use client";

import Link from "next/link";
import { LEVELS, WEEK } from "@/data/program";
import { useHydrated, useStore, weekSessions, workoutOn } from "@/lib/store";
import { WorkoutRow } from "@/components/WorkoutCard";
import { Header } from "@/components/ui";
import { IconMoon } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { wibDay } from "@/lib/time";

const ORDER = [1, 2, 3, 4, 5, 6, 0];

export default function Plan() {
  const { settings, history } = useStore();
  const ready = useHydrated();
  if (!ready) return <main className="pb-tabbar min-h-dvh" />;

  const now = new Date();
  const done = new Set(weekSessions(history, now).map((s) => s.workout));
  const L = LEVELS[settings.level];

  return (
    <main className="pb-tabbar">
      <Header
        title="Weekly Plan"
        kicker={`${ORDER.filter((d) => workoutOn(settings, d)).length} workouts${settings.remindAt ? ` · ${settings.remindAt}` : ""}`}
        right={
          <Link href="/settings#schedule" className="text-accent pb-1 text-[16px] font-medium">
            Edit
          </Link>
        }
      />

      <section className="px-5">
        <Card className="grid grid-cols-3 divide-x divide-[var(--color-line)] py-3 text-center">
          <div>
            <p className="text-[20px] font-bold">{L.label}</p>
            <p className="text-muted text-[12px]">Level</p>
          </div>
          <div>
            <p className="text-[20px] font-bold">{L.sets}</p>
            <p className="text-muted text-[12px]">Sets / move</p>
          </div>
          <div>
            <p className="text-[20px] font-bold">{settings.rest ?? L.rest}s</p>
            <p className="text-muted text-[12px]">Rest</p>
          </div>
        </Card>
      </section>

      <section className="mt-5 flex flex-col gap-2.5 px-5">
        {ORDER.map((d) => {
          const w = workoutOn(settings, d);
          if (w)
            return (
              <WorkoutRow key={d} w={w} label={WEEK[d]} done={done.has(w.id)} today={d === wibDay(now)} />
            );
          return (
            <Card key={d} className="flex items-center gap-3 p-3 opacity-80">
              <div className="grid h-14 w-14 place-items-center rounded-[16px] bg-[rgba(118,118,128,.12)] text-[13px] font-bold text-ink-2">
                {WEEK[d]}
              </div>
              <div className="flex-1">
                <p className="text-[17px] font-semibold">Rest &amp; recover</p>
                <p className="text-muted text-[13px]">Light walk or stretching</p>
              </div>
              <IconMoon size={20} className="text-muted" />
            </Card>
          );
        })}
      </section>

      <section className="mt-6 px-5">
        <Card className="p-4 text-[14px] leading-relaxed text-ink-2">
          <p className="mb-1 font-semibold text-ink">How the week works</p>
          Three dumbbell days (Mon, Thu, Fri) and two no-equipment days (Tue, Sat). Each muscle gets trained about
          twice a week. No dumbbells? Turn them off in Settings and every dumbbell move gets a bodyweight swap.
        </Card>
      </section>
    </main>
  );
}
