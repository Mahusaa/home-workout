"use client";

import Link from "next/link";
import { REST_PHOTO, WEEK, WORKOUTS } from "@/data/program";
import { daysOf, streakDays, useHydrated, useStore, weekSessions, workoutOn } from "@/lib/store";
import { addDays, dayKey, formatDate, startOfWeek, wibDate, wibDay, wibHours } from "@/lib/time";
import { HeroWorkout, WorkoutRow } from "@/components/WorkoutCard";
import { Ring } from "@/components/ui";
import { IconFlame, IconMoon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

function greeting(h: number) {
  if (h < 11) return "Good morning";
  if (h < 15) return "Good afternoon";
  if (h < 19) return "Good evening";
  return "Good night";
}

export default function Today() {
  const { settings, history } = useStore();
  const ready = useHydrated();
  // dates depend on the device clock → render after hydration only
  if (!ready) return <main className="pb-tabbar min-h-dvh" />;

  const now = new Date();
  const today = workoutOn(settings, wibDay(now));
  const week = weekSessions(history, now);
  const doneIds = new Set(week.map((s) => s.workout));
  const doneToday = history.some((h) => dayKey(new Date(h.date)) === dayKey(now));
  const streak = streakDays(history, settings);
  const totalMin = week.reduce((a, s) => a + s.minutes, 0);
  const totalKcal = week.reduce((a, s) => a + s.kcal, 0);

  // next workout after today
  const next = [1, 2, 3, 4, 5, 6, 7].map((i) => workoutOn(settings, (wibDay(now) + i) % 7)).find(Boolean);

  const monday = startOfWeek(now);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i);
    const w = workoutOn(settings, wibDay(d));
    const did = history.some((h) => dayKey(new Date(h.date)) === dayKey(d));
    return { d, w, did, isToday: dayKey(d) === dayKey(now) };
  });

  return (
    <main className="pb-tabbar">
      <header className="pt-safe px-5 pb-2">
        <p className="section-label">
          {formatDate(now, { weekday: "long", month: "long", day: "numeric" })}
        </p>
        <h1 className="large-title">
          {greeting(wibHours(now))}
          {ready && settings.name ? `, ${settings.name}` : ""}
        </h1>
      </header>

      {/* week strip */}
      <section className="px-5">
        <Card className="flex justify-between px-3 py-3">
          {days.map(({ d, w, did, isToday }) => (
            <div key={d.toISOString()} className="flex w-10 flex-col items-center gap-1.5">
              <span className={`text-[11px] font-semibold ${isToday ? "text-accent" : "text-muted"}`}>
                {WEEK[wibDay(d)].charAt(0)}
              </span>
              <span
                className={`grid h-9 w-9 place-items-center rounded-full text-[15px] font-semibold ${
                  did
                    ? "bg-good text-white"
                    : isToday
                      ? "bg-accent text-white"
                      : w
                        ? "bg-white/80 text-ink"
                        : "text-muted"
                }`}
              >
                {wibDate(d)}
              </span>
              <span className="h-1 w-1 rounded-full" style={{ background: w ? w.tint : "transparent" }} />
            </div>
          ))}
        </Card>
      </section>

      {/* today */}
      <section className="mt-6 px-5">
        <p className="section-label mb-2 px-1">Today</p>
        {today ? (
          <HeroWorkout w={today} done={ready && doneToday} />
        ) : (
          <Card className="rise overflow-hidden">
            <div className="relative aspect-[2/1] w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={REST_PHOTO} alt="" className="h-full w-full object-cover" width={1000} height={667} />
              <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 50%, rgba(255,255,255,.9) 100%)" }} />
            </div>
            <div className="px-5 pb-5">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[rgba(94,92,230,.12)] text-[#5e5ce6]">
                <IconMoon size={24} />
              </div>
              <div>
                <h2 className="text-[22px] font-bold">Rest day</h2>
                <p className="text-muted text-[15px]">Recovery is part of the plan. Stretch, walk, hydrate.</p>
              </div>
            </div>
            {next && (
              <Button asChild variant="outline" size="lg" className="mt-4 w-full">
                <Link href={`/workout/${next.id}`}>Do {next.title} anyway</Link>
              </Button>
            )}
            </div>
          </Card>
        )}
      </section>

      {/* stats */}
      <section className="mt-6 grid grid-cols-2 gap-3 px-5">
        <Card className="flex items-center gap-3 p-3.5">
          <Ring value={(ready ? doneIds.size : 0) / 5} size={52} stroke={6}>
            <span className="text-[15px] font-bold">{ready ? doneIds.size : 0}/5</span>
          </Ring>
          <div>
            <p className="text-[15px] font-semibold whitespace-nowrap">This week</p>
            <p className="text-muted text-[13px]">{ready ? totalMin : 0} min</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-3.5">
          <div className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-[rgba(255,159,10,.14)] text-[#ff9f0a]">
            <IconFlame size={28} />
          </div>
          <div>
            <p className="text-[15px] font-semibold whitespace-nowrap">{ready ? streak : 0}-day streak</p>
            <p className="text-muted text-[13px]">{ready ? totalKcal : 0} kcal</p>
          </div>
        </Card>
      </section>

      {/* this week list */}
      <section className="mt-6 px-5">
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="section-label">Your week</p>
          <Link href="/plan" className="text-accent text-[15px]">
            See plan
          </Link>
        </div>
        <div className="flex flex-col gap-2.5">
          {WORKOUTS.map((w) => ({ w, days: daysOf(settings, w.id) }))
            .filter((x) => x.days.length)
            .sort((a, b) => ((a.days[0] + 6) % 7) - ((b.days[0] + 6) % 7))
            .map(({ w, days }) => (
              <WorkoutRow
                key={w.id}
                w={w}
                label={WEEK[days[0]]}
                done={ready && doneIds.has(w.id)}
                today={days.includes(wibDay(now))}
              />
            ))}
        </div>
      </section>
    </main>
  );
}
