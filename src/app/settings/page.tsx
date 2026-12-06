"use client";

import { useState, type ReactNode } from "react";
import { LEVELS, WEEK, WORKOUTS, type Level } from "@/data/program";
import { DEFAULT_SCHEDULE, logout, resetAll, syncNow, updateSettings, useHydrated, useStore } from "@/lib/store";
import { Header, Segmented, Toggle } from "@/components/ui";
import { unlockAudio, go } from "@/lib/feedback";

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
      <button className="tap grid h-8 w-8 place-items-center rounded-full bg-[rgba(118,118,128,.12)] text-[18px]" onClick={() => onChange(Math.max(min, value - step))} aria-label="Decrease">
        −
      </button>
      <span className="w-14 text-center text-[16px] font-semibold tabular-nums">
        {value}
        <span className="text-muted text-[12px]"> {unit}</span>
      </span>
      <button className="tap grid h-8 w-8 place-items-center rounded-full bg-[rgba(118,118,128,.12)] text-[18px]" onClick={() => onChange(Math.min(max, value + step))} aria-label="Increase">
        +
      </button>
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
          <div className="glass divide-y divide-[var(--color-line)]">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="bg-accent grid h-11 w-11 shrink-0 place-items-center rounded-full text-[18px] font-bold text-white">
                {(account?.name || account?.email || "?").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[16px] font-semibold">{account?.name || "Signed in"}</p>
                <p className="text-muted truncate text-[13px]">{account?.email ?? "Syncing…"}</p>
              </div>
            </div>
            <button className="w-full px-4 py-3.5 text-left text-[16px] text-accent" onClick={() => void logout()}>
              Sign out
            </button>
          </div>
        </section>

        <section>
          <p className="section-label mb-1.5 px-1">You</p>
          <div className="glass divide-y divide-[var(--color-line)]">
            <Row title="Name">
              <input
                value={s.name}
                onChange={(e) => updateSettings({ name: e.target.value })}
                placeholder="Optional"
                className="w-36 bg-transparent text-right text-[16px] outline-none placeholder:text-muted"
              />
            </Row>
            <Row title="Body weight" sub="Used for calorie estimate">
              <Stepper value={s.bodyKg} onChange={(bodyKg) => updateSettings({ bodyKg })} min={30} max={200} unit="kg" />
            </Row>
          </div>
        </section>

        <section id="schedule" className="scroll-mt-4">
          <p className="section-label mb-1.5 px-1">Schedule</p>
          <div className="glass divide-y divide-[var(--color-line)]">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => {
              const sch = s.schedule?.length === 7 ? s.schedule : DEFAULT_SCHEDULE;
              const id = sch[d];
              const w = WORKOUTS.find((x) => x.id === id);
              return (
                <label key={d} className="flex min-h-[52px] items-center gap-3 px-4">
                  <span className="w-10 text-[15px] font-semibold">{WEEK[d]}</span>
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: w?.tint ?? "#d1d1d6" }} />
                  <select
                    value={id ?? ""}
                    onChange={(e) => {
                      const next = [...sch];
                      next[d] = e.target.value || null;
                      updateSettings({ schedule: next });
                    }}
                    className="flex-1 appearance-none bg-transparent py-3 text-right text-[16px] outline-none"
                    style={{ color: w ? "var(--color-ink)" : "var(--color-muted)" }}
                  >
                    <option value="">Rest</option>
                    {WORKOUTS.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.title}
                      </option>
                    ))}
                  </select>
                  <span className="text-muted text-[13px]">›</span>
                </label>
              );
            })}
            <Row title="Workout time" sub={s.remindAt ? "Reminder at this time" : "Off"}>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={s.remindAt ?? ""}
                  onChange={(e) => updateSettings({ remindAt: e.target.value || null })}
                  className="rounded-[10px] bg-[rgba(118,118,128,.12)] px-2.5 py-1.5 text-[16px] tabular-nums outline-none"
                />
                {s.remindAt && (
                  <button className="text-muted text-[13px]" onClick={() => updateSettings({ remindAt: null })} aria-label="Clear time">
                    ✕
                  </button>
                )}
              </div>
            </Row>
            {s.remindAt && account?.calendar && (
              <div className="px-4 py-3">
                <button
                  className="btn btn-primary w-full"
                  onClick={async () => {
                    await syncNow(); // make sure the server has the latest schedule
                    location.href = `webcal://${location.host}${account.calendar}`;
                  }}
                >
                  Add reminders to calendar
                </button>
                <p className="text-muted mt-2 text-center text-[12px]">
                  Your phone calendar alerts you at {s.remindAt} on each workout day and updates when you change this plan.
                </p>
              </div>
            )}
          </div>
        </section>

        <section>
          <p className="section-label mb-1.5 px-1">Training</p>
          <div className="glass divide-y divide-[var(--color-line)]">
            <div className="px-4 py-3">
              <p className="mb-2 text-[16px]">Level</p>
              <Segmented<Level>
                value={s.level}
                onChange={(level) => updateSettings({ level })}
                options={(Object.keys(LEVELS) as Level[]).map((k) => ({ value: k, label: LEVELS[k].label }))}
              />
              <p className="text-muted mt-2 text-[12px]">
                {L.sets} sets per move · reps ×{L.repMul} · {L.rest}s rest
              </p>
            </div>
            <Row title="I have dumbbells" sub="Off = bodyweight swaps">
              <Toggle label="I have dumbbells" on={s.hasDumbbells} onChange={(hasDumbbells) => updateSettings({ hasDumbbells })} />
            </Row>
            {s.hasDumbbells && (
              <Row title="Dumbbell weight" sub="Shown during the workout">
                <Stepper value={s.dumbbellKg} onChange={(dumbbellKg) => updateSettings({ dumbbellKg })} step={0.5} min={0.5} max={50} unit="kg" />
              </Row>
            )}
            <Row title="Rest between sets" sub={s.rest === null ? `Level default (${L.rest}s)` : "Custom"}>
              <Stepper value={s.rest ?? L.rest} onChange={(rest) => updateSettings({ rest })} step={5} min={10} max={180} unit="s" />
            </Row>
          </div>
        </section>

        <section>
          <p className="section-label mb-1.5 px-1">During workout</p>
          <div className="glass divide-y divide-[var(--color-line)]">
            <Row title="Sound & voice" sub="Beeps and exercise names">
              <Toggle
                label="Sound"
                on={s.sound}
                onChange={(sound) => {
                  updateSettings({ sound });
                  if (sound) {
                    unlockAudio();
                    go();
                  }
                }}
              />
            </Row>
            <Row title="Vibration" sub="Android only">
              <Toggle label="Vibration" on={s.vibrate} onChange={(vibrate) => updateSettings({ vibrate })} />
            </Row>
          </div>
        </section>

        <section>
          <p className="section-label mb-1.5 px-1">Data</p>
          <div className="glass divide-y divide-[var(--color-line)]">
            <Row title="Workouts completed">
              <span className="text-muted text-[16px]">{history.length}</span>
            </Row>
            <button className="w-full px-4 py-3.5 text-left text-[16px] text-[#ff3b30]" onClick={() => (confirm ? (resetAll(), setConfirm(false)) : setConfirm(true))}>
              {confirm ? "Tap again to reset settings" : "Reset settings on this device"}
            </button>
          </div>
        </section>

        <section className="glass p-4 text-[13px] leading-relaxed text-ink-2">
          <p className="mb-1 font-semibold text-ink">Install on your phone</p>
          <b>iPhone:</b> open in Safari → Share → <i>Add to Home Screen</i>.<br />
          <b>Android:</b> Chrome menu ⋮ → <i>Install app</i>.<br />
          Works offline after the first visit; progress syncs when you are back online.
          <p className="text-muted mt-3 text-[11px]">
            Animations are original illustrations; cover photos from Unsplash. Time shown is total time incl. rests; calories are estimates.
          </p>
        </section>
      </div>
    </main>
  );
}
