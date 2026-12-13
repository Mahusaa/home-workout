"use client";

import { useState, type ReactNode } from "react";
import { LEVELS, WEEK, WORKOUTS, type Level } from "@/data/program";
import { DEFAULT_SCHEDULE, logout, resetAll, syncNow, updateSettings, useHydrated, useStore } from "@/lib/store";
import { Header } from "@/components/ui";
import { unlockAudio, go } from "@/lib/feedback";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Minus, Plus, X } from "lucide-react";

function Row({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[56px] items-center justify-between gap-3 px-4 py-2.5">
      <div className="min-w-0">
        <p className="text-[16px]">{title}</p>
        {sub && <p className="text-muted text-[12px]">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

function Stepper({ value, onChange, step = 1, min = 0, max = 999, unit }: { value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number; unit: string }) {
  return (
    <div className="flex items-center gap-2">
      <Button variant="secondary" size="icon" className="size-8 rounded-full" onClick={() => onChange(Math.max(min, value - step))} aria-label="Decrease">
        <Minus size={16} />
      </Button>
      <span className="w-14 text-center text-[16px] font-semibold tabular-nums">
        {value}
        <span className="text-muted text-[12px]"> {unit}</span>
      </span>
      <Button variant="secondary" size="icon" className="size-8 rounded-full" onClick={() => onChange(Math.min(max, value + step))} aria-label="Increase">
        <Plus size={16} />
      </Button>
    </div>
  );
}

export default function Settings() {
  const { settings: s, history, account } = useStore();
  const ready = useHydrated();
  const [confirm, setConfirm] = useState(false);
  if (!ready) return <main className="pb-tabbar min-h-dvh" />;

  const L = LEVELS[s.level];

  return (
    <main className="pb-tabbar">
      <Header title="Settings" />

      <div className="flex flex-col gap-5 px-5">
        <section>
          <p className="section-label mb-1.5 px-1">Account</p>
          <Card className="divide-y">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="bg-accent grid h-11 w-11 shrink-0 place-items-center rounded-full text-[18px] font-bold text-white">
                {(account?.name || account?.email || "?").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[16px] font-semibold">{account?.name || "Signed in"}</p>
                <p className="text-muted truncate text-[13px]">{account?.email ?? "Syncing…"}</p>
              </div>
            </div>
            <Button variant="ghost" className="text-primary h-12 w-full justify-start rounded-none rounded-b-xl px-4 text-[16px] font-normal" onClick={() => void logout()}>
              Sign out
            </Button>
          </Card>
        </section>

        <section>
          <p className="section-label mb-1.5 px-1">You</p>
          <Card className="divide-y">
            <Row title="Name">
              <Input
                value={s.name}
                onChange={(e) => updateSettings({ name: e.target.value })}
                placeholder="Optional"
                className="h-9 w-40 text-right"
              />
            </Row>
            <Row title="Body weight" sub="Used for calorie estimate">
              <Stepper value={s.bodyKg} onChange={(bodyKg) => updateSettings({ bodyKg })} min={30} max={200} unit="kg" />
            </Row>
          </Card>
        </section>

        <section id="schedule" className="scroll-mt-4">
          <p className="section-label mb-1.5 px-1">Schedule</p>
          <Card className="divide-y">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => {
              const sch = s.schedule?.length === 7 ? s.schedule : DEFAULT_SCHEDULE;
              const id = sch[d];
              const w = WORKOUTS.find((x) => x.id === id);
              return (
                <div key={d} className="flex min-h-[52px] items-center gap-3 px-4">
                  <span className="w-10 text-[15px] font-semibold">{WEEK[d]}</span>
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: w?.tint ?? "#d1d1d6" }} />
                  <Select
                    value={id ?? "rest"}
                    onValueChange={(v) => {
                      const next = [...sch];
                      next[d] = v === "rest" ? null : v;
                      updateSettings({ schedule: next });
                    }}
                  >
                    <SelectTrigger aria-label={`${WEEK[d]} workout`} className={`ml-auto w-[190px] justify-between ${w ? "" : "text-muted-foreground"}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="end">
                      <SelectItem value="rest">Rest</SelectItem>
                      {WORKOUTS.map((x) => (
                        <SelectItem key={x.id} value={x.id}>
                          {x.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              );
            })}
            <Row title="Workout time" sub={s.remindAt ? "Reminder at this time" : "Off"}>
              <div className="flex items-center gap-2">
                <Input
                  type="time"
                  value={s.remindAt ?? ""}
                  onChange={(e) => updateSettings({ remindAt: e.target.value || null })}
                  className="h-9 w-auto tabular-nums"
                />
                {s.remindAt && (
                  <Button variant="ghost" size="icon" className="text-muted-foreground size-8" onClick={() => updateSettings({ remindAt: null })} aria-label="Clear time">
                    <X size={16} />
                  </Button>
                )}
              </div>
            </Row>
            {s.remindAt && account?.calendar && (
              <div className="px-4 py-3">
                <Button
                  size="lg"
                  className="w-full"
                  onClick={async () => {
                    await syncNow(); // make sure the server has the latest schedule
                    location.href = `webcal://${location.host}${account.calendar}`;
                  }}
                >
                  Add reminders to calendar
                </Button>
                <p className="text-muted mt-2 text-center text-[12px]">
                  Your phone calendar alerts you at {s.remindAt} on each workout day and updates when you change this plan.
                </p>
              </div>
            )}
          </Card>
        </section>

        <section>
          <p className="section-label mb-1.5 px-1">Training</p>
          <Card className="divide-y">
            <div className="px-4 py-3">
              <p className="mb-2 text-[16px]">Level</p>
              <Tabs value={s.level} onValueChange={(v) => updateSettings({ level: v as Level })}>
  <TabsList className="w-full">
    {(Object.keys(LEVELS) as Level[]).map((k) => (
      <TabsTrigger key={k} value={k}>
        {LEVELS[k].label}
      </TabsTrigger>
    ))}
  </TabsList>
</Tabs>
              <p className="text-muted mt-2 text-[12px]">
                {L.sets} sets per move · reps ×{L.repMul} · {L.rest}s rest
              </p>
            </div>
            <Row title="I have dumbbells" sub="Off = bodyweight swaps">
              <Switch aria-label="I have dumbbells" checked={s.hasDumbbells} onCheckedChange={(hasDumbbells) => updateSettings({ hasDumbbells })} />
            </Row>
            {s.hasDumbbells && (
              <Row title="Dumbbell weight" sub="Shown during the workout">
                <Stepper value={s.dumbbellKg} onChange={(dumbbellKg) => updateSettings({ dumbbellKg })} step={0.5} min={0.5} max={50} unit="kg" />
              </Row>
            )}
            <Row title="Rest between sets" sub={s.rest === null ? `Level default (${L.rest}s)` : "Custom"}>
              <Stepper value={s.rest ?? L.rest} onChange={(rest) => updateSettings({ rest })} step={5} min={10} max={180} unit="s" />
            </Row>
          </Card>
        </section>

        <section>
          <p className="section-label mb-1.5 px-1">During workout</p>
          <Card className="divide-y">
            <Row title="Sound & voice" sub="Beeps and exercise names">
              <Switch
                aria-label="Sound"
                checked={s.sound}
                onCheckedChange={(sound) => {
                  updateSettings({ sound });
                  if (sound) {
                    unlockAudio();
                    go();
                  }
                }}
              />
            </Row>
            <Row title="Vibration" sub="Android only">
              <Switch aria-label="Vibration" checked={s.vibrate} onCheckedChange={(vibrate) => updateSettings({ vibrate })} />
            </Row>
          </Card>
        </section>

        <section>
          <p className="section-label mb-1.5 px-1">Data</p>
          <Card className="divide-y">
            <Row title="Workouts completed">
              <span className="text-muted text-[16px]">{history.length}</span>
            </Row>
            <Button variant="ghost" className="text-destructive h-12 w-full justify-start rounded-none rounded-b-xl px-4 text-[16px] font-normal" onClick={() => (confirm ? (resetAll(), setConfirm(false)) : setConfirm(true))}>
              {confirm ? "Tap again to reset settings" : "Reset settings on this device"}
            </Button>
          </Card>
        </section>

        <Card className="p-4 text-[13px] leading-relaxed text-ink-2">
          <p className="mb-1 font-semibold text-ink">Install on your phone</p>
          <b>iPhone:</b> open in Safari → Share → <i>Add to Home Screen</i>.<br />
          <b>Android:</b> Chrome menu ⋮ → <i>Install app</i>.<br />
          Works offline after the first visit; progress syncs when you are back online.
          <p className="text-muted mt-3 text-[11px]">
            Animations are original illustrations; cover photos from Unsplash. Time shown is total time incl. rests; calories are estimates.
          </p>
        </Card>
      </div>
    </main>
  );
}
