"use client";

import { useSyncExternalStore } from "react";
import { WORKOUTS, type Level, type Workout } from "@/data/program";

export type Settings = {
  level: Level;
  hasDumbbells: boolean;
  dumbbellKg: number;
  bodyKg: number;
  rest: number | null; // null = level default
  sound: boolean;
  vibrate: boolean;
  name: string;
  /** index = weekday (0 Sun … 6 Sat) → workout id, or null for rest */
  schedule: (string | null)[];
  /** "HH:MM" local time for calendar reminders, or null */
  remindAt: string | null;
  /** your own exercise picks per workout slot (see Swaps in session.ts) */
  swaps: Record<string, string>;
  /** rep counter speed: 1 = normal pace, 2 = twice as fast */
  repSpeed: number;
};

export const DEFAULT_SCHEDULE: (string | null)[] = Array.from(
  { length: 7 },
  (_, d) => WORKOUTS.find((w) => w.weekday === d)?.id ?? null,
);

const byWorkoutId = new Map(WORKOUTS.map((w) => [w.id, w]));
const sched = (s: Pick<Settings, "schedule">) => (s.schedule?.length === 7 ? s.schedule : DEFAULT_SCHEDULE);
/** workout planned for a weekday (0 = Sun) */
export const workoutOn = (s: Pick<Settings, "schedule">, day: number): Workout | undefined => {
  const id = sched(s)[day];
  return id ? byWorkoutId.get(id) : undefined;
};
/** weekdays a workout is planned on, Monday-first */
export const daysOf = (s: Pick<Settings, "schedule">, id: string) =>
  [1, 2, 3, 4, 5, 6, 0].filter((d) => sched(s)[d] === id);

export type Session = { clientId: string; workout: string; date: string; minutes: number; kcal: number };
export type Account = { id: string; email: string; name: string; calendar?: string } | null;

type State = { settings: Settings; history: Session[]; account: Account };

const KEY = "hw-state-v1";

const DEFAULT: State = {
  settings: {
    level: "beginner",
    hasDumbbells: true,
    dumbbellKg: 5,
    bodyKg: 70,
    rest: null,
    sound: true,
    vibrate: true,
    name: "",
    schedule: DEFAULT_SCHEDULE,
    remindAt: null,
    swaps: {},
    repSpeed: 1,
  },
  history: [],
  account: null,
};

let state: State = DEFAULT;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<State>;
      const history = (p.history ?? []).map((h) => ({ ...h, clientId: h.clientId ?? newId() }));
      state = { settings: { ...DEFAULT.settings, ...p.settings }, history, account: p.account ?? null };
    }
  } catch {
    /* ignore corrupt storage */
  }
}

export const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

function emit(sync = true) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full / private mode */
  }
  listeners.forEach((l) => l());
  if (sync) scheduleSync();
}

// ---- server sync (Neon) -------------------------------------------------

let syncTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleSync() {
  if (!state.account || typeof window === "undefined") return;
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => void syncNow(), 800);
}

type Remote = { settings: Partial<Settings> | null; history: Session[] };

function applyRemote(r: Remote, preferRemoteSettings: boolean) {
  const seen = new Set(state.history.map((h) => h.clientId));
  const merged = [...state.history, ...r.history.filter((h) => !seen.has(h.clientId))].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  const settings = preferRemoteSettings && r.settings ? { ...state.settings, ...r.settings } : state.settings;
  state = { ...state, history: merged, settings };
  emit(false);
}

/** push local → server, merge server → local */
export async function syncNow(preferRemoteSettings = false) {
  load();
  if (!state.account) return;
  try {
    if (preferRemoteSettings) {
      const g = await fetch("/api/sync", { cache: "no-store" });
      if (g.status === 401) return signedOut();
      if (g.ok) applyRemote(await g.json(), true);
    }
    const res = await fetch("/api/sync", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ settings: state.settings, history: state.history }),
    });
    if (res.status === 401) return signedOut();
    if (res.ok) applyRemote(await res.json(), false);
  } catch {
    /* offline — will retry on next change / app open */
  }
}

export function signedIn(account: NonNullable<Account>) {
  load();
  state = { ...state, account };
  emit(false);
  void syncNow(true);
}

export function signedOut() {
  state = { ...DEFAULT };
  emit(false);
  if (typeof window !== "undefined" && location.pathname !== "/login") location.href = "/login";
}

export async function logout() {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } finally {
    signedOut();
  }
}

/** on app open: confirm the session is still valid, then pull + push */
export async function bootSession() {
  load();
  try {
    const r = await fetch("/api/me", { cache: "no-store" });
    if (r.status === 401) {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
      return signedOut();
    }
    if (r.ok) {
      const { user, calendar } = await r.json();
      state = { ...state, account: { ...user, calendar } };
      emit(false);
      await syncNow(true);
    }
  } catch {
    /* offline: keep using local data */
  }
}

export function updateSettings(patch: Partial<Settings>) {
  load();
  state = { ...state, settings: { ...state.settings, ...patch } };
  emit();
}

export function addSession(s: Omit<Session, "clientId">) {
  load();
  state = { ...state, history: [...state.history, { ...s, clientId: newId() }] };
  emit();
}

/** clears this device's settings (history on the server is kept) */
export function resetAll() {
  state = { ...DEFAULT, account: state.account };
  emit();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const getSnapshot = () => {
  load();
  return state;
};
const getServerSnapshot = () => DEFAULT;

export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** true after hydration – use to avoid flashing defaults */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

// ---- date helpers -------------------------------------------------------

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function startOfWeek(d = new Date()) {
  const x = new Date(d);
  const diff = (x.getDay() + 6) % 7; // Monday start
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - diff);
  return x;
}

export function weekSessions(history: Session[], ref = new Date()) {
  const start = startOfWeek(ref).getTime();
  const end = start + 7 * 864e5;
  return history.filter((h) => {
    const t = new Date(h.date).getTime();
    return t >= start && t < end;
  });
}

export function streakDays(history: Session[], settings?: Pick<Settings, "schedule">) {
  const days = new Set(history.map((h) => dayKey(new Date(h.date))));
  let n = 0;
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  // count back; planned rest days do not break the streak
  for (let i = 0; i < 400; i++) {
    const k = dayKey(d);
    const rest = settings ? !workoutOn(settings, d.getDay()) : d.getDay() === 0 || d.getDay() === 3;
    if (days.has(k)) n++;
    else if (!rest) break;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
