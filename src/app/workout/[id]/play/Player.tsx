"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { getWorkout, type Workout } from "@/data/program";
import { buildSteps, kcal, repLabel, workSecs, type Item, type Step } from "@/lib/session";
import { VideoButton } from "@/components/VideoSheet";
import Figure from "@/components/Figure";
import { addSession, useHydrated, useStore, type Settings } from "@/lib/store";
import { beep, buzz, cheer, go, say, tick, unlockAudio } from "@/lib/feedback";
import { Ring } from "@/components/ui";
import { IconCheck, IconClose, IconFlame, IconClock, IconInfo, IconNext, IconPause, IconPlay, IconPrev } from "@/components/icons";

const READY_SECS = 10;

export default function Player({ id }: { id: string }) {
  const ready = useHydrated();
  const { settings } = useStore();
  if (!ready) return <main className="min-h-dvh" />;
  return <Run w={getWorkout(id)!} settings={settings} />;
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, "0")}`;

function stepSecs(st: Step | undefined): number | null {
  if (!st) return null;
  if (st.kind === "rest") return st.secs;
  if (st.item.secs) return st.item.secs * (st.item.side ? 2 : 1);
  return null; // rep-based: user taps Done
}

function useWakeLock() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
    const req = async () => {
      try {
        if (nav.wakeLock && document.visibilityState === "visible") lock = await nav.wakeLock.request("screen");
      } catch {
        /* denied / unsupported */
      }
    };
    void req();
    const onVis = () => document.visibilityState === "visible" && void req();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      void lock?.release().catch(() => {});
    };
  }, []);
}

function Run({ w, settings }: { w: Workout; settings: Settings }) {
  const router = useRouter();
  const [steps] = useState(() => buildSteps(w, settings.level, settings.hasDumbbells, settings.rest ?? undefined, settings.swaps));
  const [idx, setIdx] = useState(-1); // -1 = get ready, steps.length = finished
  const [left, setLeft] = useState<number | null>(READY_SECS); // seconds remaining for timed phases
  const [paused, setPaused] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [sheet, setSheet] = useState(false);
  const wasPaused = useRef(false);
  const openSheet = () => {
    wasPaused.current = S.current.paused;
    setPaused(true); // countdown waits while you read / watch
    setSheet(true);
  };
  const closeSheet = () => {
    setSheet(false);
    setPaused(wasPaused.current);
  };
  const [confirmExit, setConfirmExit] = useState(false);
  const [saved, setSaved] = useState(false);

  const S = useRef({ idx, left, paused, sound: settings.sound, vib: settings.vibrate });
  S.current = { idx, left, paused, sound: settings.sound, vib: settings.vibrate };

  useWakeLock();

  const finished = idx >= steps.length;
  const cur = idx >= 0 ? steps[idx] : undefined;

  const enter = useCallback(
    (i: number) => {
      const { sound, vib } = S.current;
      const st = steps[i];
      setIdx(i);
      setPaused(false);
      setLeft(stepSecs(st));
      if (i >= steps.length) {
        if (sound) {
          cheer();
          say("Workout complete. Great job!");
        }
        if (vib) buzz([80, 60, 80, 60, 200]);
        return;
      }
      if (!st) return;
      if (st.kind === "work") {
        if (sound) {
          go();
          say(`${st.item.ex.name}. ${st.item.secs ? `${st.item.secs} seconds` : `${st.item.reps} reps`}${st.item.side ? " each side" : ""}`);
        }
        if (vib) buzz(120);
      } else {
        if (sound) say(st.switch ? `Switch. ${st.next.ex.name}` : `Rest. Next up, ${st.next.ex.name}`);
        if (vib) buzz([60, 40, 60]);
      }
    },
    [steps],
  );

  // master clock
  useEffect(() => {
    if (finished) return;
    const t = setInterval(() => {
      const s = S.current;
      setElapsed(Math.round((Date.now() - startedAt) / 1000)); // wall clock, pauses included
      if (s.paused) return;
      if (s.left === null) return;
      const n = s.left - 1;
      if (s.sound && n > 0 && n <= 3) tick();
      // half-way on per-side timed holds
      const st = steps[s.idx];
      if (st?.kind === "work" && st.item.side && st.item.secs && n === st.item.secs) {
        if (s.sound) {
          beep(990, 160);
          say("Switch sides");
        }
        if (s.vib) buzz(150);
      }
      if (n <= 0) enter(s.idx + 1);
      else setLeft(n);
    }, 1000);
    return () => clearInterval(t);
  }, [finished, enter, steps, startedAt]);

  const minutes = Math.max(1, Math.round(elapsed / 60));
  const burned = kcal(minutes, w.style, settings.bodyKg);

  useEffect(() => {
    if (finished && !saved) {
      addSession({ workout: w.id, date: new Date().toISOString(), minutes, kcal: burned });
      setSaved(true);
    }
  }, [finished, saved, w.id, minutes, burned]);

  const next = () => {
    unlockAudio();
    enter(Math.min(steps.length, idx + 1));
  };
  const prev = () => {
    unlockAudio();
    let i = idx - 1;
    while (i > 0 && steps[i]?.kind === "rest") i--;
    enter(Math.max(0, i));
  };

  const workSteps = steps.filter((s) => s.kind === "work").length;
  const workDone = steps.slice(0, Math.max(0, idx)).filter((s) => s.kind === "work").length;
  const progress = finished ? 1 : workDone / workSteps;

  // ---------- finished ----------
  if (finished) {
    return (
      <main className="pt-safe pb-safe flex min-h-dvh flex-col px-5">
        <Confetti />
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="rise grid h-24 w-24 place-items-center rounded-full bg-good text-white shadow-[0_12px_40px_rgba(48,209,88,.45)]">
            <IconCheck size={48} strokeWidth={3} />
          </div>
          <h1 className="large-title mt-6">Workout complete!</h1>
          <p className="text-muted mt-1 text-[17px]">{w.title}</p>
          <div className="glass mt-8 grid w-full grid-cols-3 divide-x divide-[var(--color-line)] py-4">
            <Stat icon={<IconClock size={18} />} value={fmt(elapsed)} label="Time" />
            <Stat icon={<IconFlame size={18} />} value={`${burned}`} label="kcal" />
            <Stat icon={<IconCheck size={18} />} value={`${workSteps}`} label="Sets" />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <button className="btn btn-primary w-full" onClick={() => router.push("/")}>
            Done
          </button>
          <Link href="/plan" className="btn btn-ghost w-full">
            View weekly plan
          </Link>
        </div>
      </main>
    );
  }

  // ---------- get ready / work / rest ----------
  const isRest = cur?.kind === "rest";
  const shown: Item = idx < 0 ? (steps[0] as Extract<Step, { kind: "work" }>).item : cur!.kind === "work" ? cur!.item : cur!.next;
  const total = idx < 0 ? READY_SECS : stepSecs(cur) ?? 0;
  const phaseLabel =
    idx < 0
      ? "Get ready"
      : cur!.kind === "rest"
        ? cur!.switch
          ? "Switch"
          : "Rest"
        : cur!.phase === "warmup"
          ? "Warm-up"
          : cur!.phase === "cooldown"
            ? "Cool-down"
            : w.style === "hiit"
              ? `Round ${cur!.set} of ${cur!.sets}`
              : cur!.tag
                ? `Superset ${cur!.tag} · Round ${cur!.set} of ${cur!.sets}`
              : `Set ${cur!.set} of ${cur!.sets}`;

  return (
    <main className="pt-safe pb-safe flex min-h-dvh flex-col" onPointerDown={unlockAudio}>
      {/* top bar */}
      <div className="flex items-center gap-3 px-4 pb-3">
        <button
          aria-label="Quit workout"
          className="glass-strong tap grid h-10 w-10 shrink-0 place-items-center rounded-full"
          onClick={() => setConfirmExit(true)}
        >
          <IconClose size={18} />
        </button>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[rgba(118,118,128,.16)]">
          <div className="bg-accent h-full rounded-full transition-[width] duration-500" style={{ width: `${progress * 100}%` }} />
        </div>
        <span className="text-muted w-12 text-right text-[13px] font-semibold tabular-nums">{fmt(elapsed)}</span>
      </div>

      {isRest ? (
        <RestView
          left={left ?? 0}
          total={total}
          next={shown}
          label={cur?.kind === "rest" && cur.switch ? "Switch to" : "Rest"}
          onAdd={() => setLeft((l) => (l ?? 0) + 20)}
          onSkip={next}
          upcoming={workDone + 1}
          of={workSteps}
        />
      ) : (
        <>
          {/* demo */}
          <div className="px-4">
            <div className="glass relative overflow-hidden p-0">
              <div className="aspect-[3/2] w-full overflow-hidden rounded-[22px] bg-white">
                <Figure key={shown.ex.id} id={shown.ex.id} className="h-full w-full" speed={paused ? 0.0001 : 1} />
              </div>
              <button
                aria-label="How to do it"
                onClick={openSheet}
                className="glass-strong tap absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full"
              >
                <IconInfo size={18} />
              </button>
            </div>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <p className="section-label">{phaseLabel}</p>
            <h1 className="mt-1 text-[28px] leading-tight font-bold tracking-tight">{shown.ex.name}</h1>
            {shown.swapped && <p className="mt-1 text-[13px] text-[#1f9d47]">No-dumbbell swap</p>}

            <div className="mt-5">
              {idx < 0 || left !== null ? (
                <Ring value={(left ?? 0) / (total || 1)} size={150} stroke={10} color={idx < 0 ? "#ff9f0a" : "var(--color-accent)"}>
                  <div>
                    <p className="text-[44px] leading-none font-bold tabular-nums">{left}</p>
                    <p className="text-muted mt-1 text-[13px]">
                      {idx < 0 ? "seconds" : shown.side ? (left! > (shown.secs ?? 0) ? "first side" : "second side") : "seconds"}
                    </p>
                  </div>
                </Ring>
              ) : (
                <div>
                  <p className="text-[64px] leading-none font-bold tracking-tight">×{shown.reps}</p>
                  <p className="text-muted mt-1 text-[15px]">about {Math.max(5, Math.round(workSecs(shown) / 5) * 5)} seconds</p>
                  <p className="text-muted mt-2 text-[15px]">
                    {shown.side ? "reps each side" : "reps"}
                    {shown.ex.equipment === "dumbbell" ? ` · ${settings.dumbbellKg} kg` : ""}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* controls */}
          <div className="px-5">
            {idx < 0 ? (
              <button className="btn btn-primary w-full" onClick={next}>
                Start now
              </button>
            ) : (
              <div className="flex items-center justify-between gap-4">
                <button aria-label="Previous" className="btn btn-ghost h-14 w-14 p-0" onClick={prev} disabled={idx <= 0}>
                  <IconPrev size={22} />
                </button>
                {left !== null ? (
                  <button
                    aria-label={paused ? "Resume" : "Pause"}
                    className="btn btn-primary h-16 flex-1"
                    onClick={() => {
                      unlockAudio();
                      setPaused((p) => !p);
                    }}
                  >
                    {paused ? <IconPlay size={22} /> : <IconPause size={22} />}
                    {paused ? "Resume" : "Pause"}
                  </button>
                ) : (
                  <button className="btn btn-primary h-16 flex-1" onClick={next}>
                    <IconCheck size={22} strokeWidth={2.6} /> Done
                  </button>
                )}
                <button aria-label="Next" className="btn btn-ghost h-14 w-14 p-0" onClick={next}>
                  <IconNext size={22} />
                </button>
              </div>
            )}
            <p className="text-muted mt-3 text-center text-[12px]">
              {idx < 0 ? "Up first" : "Exercise"} {Math.min(workDone + 1, workSteps)} of {workSteps}
            </p>
          </div>
        </>
      )}

      {sheet && <HowTo item={shown} onClose={closeSheet} />}
      {confirmExit && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-black/25 p-4" onClick={() => setConfirmExit(false)}>
          <div className="glass-strong rise mx-auto w-full max-w-[440px] rounded-[26px] p-5 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="text-[19px] font-bold">End workout?</p>
            <p className="text-muted mt-1 text-[15px]">Your progress for this session won&apos;t be saved.</p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button className="btn btn-primary w-full" onClick={() => setConfirmExit(false)}>
                Keep going
              </button>
              <button className="btn btn-ghost w-full text-[#ff3b30]" onClick={() => router.push(`/workout/${w.id}`)}>
                End workout
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function RestView({
  label,
  left,
  total,
  next,
  onAdd,
  onSkip,
  upcoming,
  of,
}: {
  label: string;
  left: number;
  total: number;
  next: Item;
  onAdd: () => void;
  onSkip: () => void;
  upcoming: number;
  of: number;
}) {
  return (
    <div className="flex flex-1 flex-col px-5">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <p className="section-label">{label}</p>
        <p className="mt-2 text-[88px] leading-none font-bold tracking-tight tabular-nums">{fmt(left)}</p>
        <div className="mt-6 flex gap-3">
          <button className="btn btn-ghost min-w-[110px]" onClick={onAdd}>
            +20s
          </button>
          <button className="btn btn-primary min-w-[110px]" onClick={onSkip}>
            Skip
          </button>
        </div>
        <div className="mt-6 h-1.5 w-40 overflow-hidden rounded-full bg-[rgba(118,118,128,.16)]">
          <div className="h-full rounded-full bg-[#30d158] transition-[width] duration-1000 ease-linear" style={{ width: `${(left / (total || 1)) * 100}%` }} />
        </div>
      </div>
      <div className="glass mb-2 flex items-center gap-3 p-3">
        <div className="h-[84px] w-[126px] shrink-0 overflow-hidden rounded-[14px] bg-white">
          <Figure id={next.ex.id} className="h-full w-full" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="section-label">
            Next {upcoming}/{of}
          </p>
          <p className="truncate text-[17px] font-semibold">{next.ex.name}</p>
          <p className="text-muted text-[14px]">{repLabel(next)}</p>
        </div>
      </div>
    </div>
  );
}

function HowTo({ item, onClose }: { item: Item; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/25" onClick={onClose}>
      <div
        className="glass-strong rise mx-auto max-h-[85dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[28px] p-5"
        style={{ paddingBottom: "calc(var(--safe-bottom) + 20px)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[rgba(60,60,67,.2)]" />
        <div className="overflow-hidden rounded-[18px]">
          <Figure id={item.ex.id} className="aspect-[3/2] w-full" />
        </div>
        <p className="mt-4 text-[22px] font-bold">{item.ex.name}</p>
        <p className="text-muted text-[13px]">{item.ex.muscles.join(" · ")}</p>
        <ul className="mt-3 flex flex-col gap-2">
          {item.ex.cues.map((c) => (
            <li key={c} className="flex items-center gap-2.5 text-[16px] text-ink">
              <span className="bg-good grid h-5 w-5 shrink-0 place-items-center rounded-full text-white">
                <IconCheck size={12} strokeWidth={3.2} />
              </span>
              {c}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex gap-2.5">
          <VideoButton exId={item.ex.id} name={item.ex.name} className="flex-1" />
          <button className="btn btn-primary flex-1" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-muted">{icon}</span>
      <span className="text-[22px] font-bold tabular-nums">{value}</span>
      <span className="text-muted text-[12px]">{label}</span>
    </div>
  );
}

function Confetti() {
  const colors = ["#0a84ff", "#30d158", "#ff9f0a", "#ff375f", "#5e5ce6", "#64d2ff"];
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      <style>{`@keyframes fall{0%{transform:translateY(-10vh) rotate(0)}100%{transform:translateY(110vh) rotate(720deg)}}`}</style>
      {Array.from({ length: 40 }, (_, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: `${(i * 37) % 100}%`,
            top: 0,
            width: 8,
            height: 14,
            borderRadius: 3,
            background: colors[i % colors.length],
            animation: `fall ${2.4 + (i % 5) * 0.4}s ${(i % 10) * 0.15}s ease-in forwards`,
            opacity: 0.9,
          }}
        />
      ))}
    </div>
  );
}
