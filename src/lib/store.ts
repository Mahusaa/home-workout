"use client";

import { useSyncExternalStore } from "react";
import type { Level } from "@/data/program";

export type Settings = {
  level: Level;
  hasDumbbells: boolean;
  dumbbellKg: number;
  bodyKg: number;
  rest: number | null; // null = level default
  sound: boolean;
  vibrate: boolean;
  name: string;
};

export type Session = { workout: string; date: string; minutes: number; kcal: number };

type State = { settings: Settings; history: Session[] };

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
  },
  history: [],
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
      state = { settings: { ...DEFAULT.settings, ...p.settings }, history: p.history ?? [] };
    }
  } catch {
    /* ignore corrupt storage */
  }
}

function emit() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full / private mode */
  }
  listeners.forEach((l) => l());
}

export function updateSettings(patch: Partial<Settings>) {
  load();
  state = { ...state, settings: { ...state.settings, ...patch } };
  emit();
}

export function addSession(s: Session) {
  load();
  state = { ...state, history: [...state.history, s] };
  emit();
}

export function resetAll() {
  state = DEFAULT;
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

export function streakDays(history: Session[]) {
  const days = new Set(history.map((h) => dayKey(new Date(h.date))));
  let n = 0;
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  // count back allowing rest days (Wed/Sun) without breaking the streak
  for (let i = 0; i < 400; i++) {
    const k = dayKey(d);
    const rest = d.getDay() === 0 || d.getDay() === 3;
    if (days.has(k)) n++;
    else if (!rest) break;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
