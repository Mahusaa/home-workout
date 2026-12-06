import catalog from "@/data/exercises.json";
import { LEVELS, type Level, type Move, type Workout } from "@/data/program";

export type Exercise = {
  id: string;
  name: string;
  equipment: "dumbbell" | "none";
  level: string;
  category: string;
  primary: string[];
  secondary: string[];
  instructions: string[];
  source: string;
};

export const EXERCISES = catalog as Exercise[];
const byId = new Map(EXERCISES.map((e) => [e.id, e]));

export const getExercise = (id: string): Exercise =>
  byId.get(id) ?? {
    id,
    name: id.replace(/-/g, " "),
    equipment: "none",
    level: "beginner",
    category: "strength",
    primary: [],
    secondary: [],
    instructions: [],
    source: "",
  };

export const media = (id: string) => `/ex/${id}.webp`;
export const thumb = (id: string) => `/ex/thumb/${id}.webp`;

export type Phase = "warmup" | "main" | "cooldown";

/** A resolved move after applying level + equipment choice. */
export type Item = {
  ex: Exercise;
  reps?: number;
  secs?: number;
  side?: boolean;
  swapped: boolean;
};

export type Step =
  | { kind: "work"; phase: Phase; item: Item; set: number; sets: number }
  | { kind: "rest"; secs: number; next: Item };

const SEC_PER_REP = 3;

function resolve(m: Move, level: Level, hasDumbbells: boolean, phase: Phase): Item {
  const L = LEVELS[level];
  const ex0 = getExercise(m.ex);
  const useSwap = !hasDumbbells && ex0.equipment === "dumbbell" && !!m.swap;
  const src = useSwap ? { ...m.swap! } : m;
  const scale = phase === "main";
  return {
    ex: getExercise(src.ex),
    reps: src.reps ? Math.max(4, Math.round(src.reps * (scale ? L.repMul : 1))) : undefined,
    secs: src.secs ? Math.round((src.secs * (scale ? L.secMul : 1)) / 5) * 5 : undefined,
    side: src.side,
    swapped: useSwap,
  };
}

export function resolveWorkout(w: Workout, level: Level, hasDumbbells: boolean) {
  return {
    warmup: w.warmup.map((m) => resolve(m, level, hasDumbbells, "warmup")),
    main: w.main.map((m) => resolve(m, level, hasDumbbells, "main")),
    cooldown: w.cooldown.map((m) => resolve(m, level, hasDumbbells, "cooldown")),
  };
}

export function buildSteps(w: Workout, level: Level, hasDumbbells: boolean, restOverride?: number): Step[] {
  const L = LEVELS[level];
  const rest = restOverride ?? (w.style === "hiit" ? Math.max(15, L.rest - 20) : L.rest);
  const r = resolveWorkout(w, level, hasDumbbells);
  const work: Step[] = [];

  r.warmup.forEach((item) => work.push({ kind: "work", phase: "warmup", item, set: 1, sets: 1 }));

  if (w.style === "hiit") {
    // circuit: every move once per round
    const rounds = Math.max(2, L.sets - 1);
    for (let s = 1; s <= rounds; s++)
      r.main.forEach((item) => work.push({ kind: "work", phase: "main", item, set: s, sets: rounds }));
  } else {
    r.main.forEach((item) => {
      for (let s = 1; s <= L.sets; s++) work.push({ kind: "work", phase: "main", item, set: s, sets: L.sets });
    });
  }

  r.cooldown.forEach((item) => work.push({ kind: "work", phase: "cooldown", item, set: 1, sets: 1 }));

  // insert rests between main-phase work steps (and after warm-up)
  const steps: Step[] = [];
  work.forEach((st, i) => {
    steps.push(st);
    const nxt = work[i + 1];
    if (!nxt || st.kind !== "work" || nxt.kind !== "work") return;
    if (st.phase === "main" || (st.phase === "warmup" && nxt.phase === "main")) {
      const secs = st.phase === "main" && nxt.phase === "cooldown" ? 20 : rest;
      steps.push({ kind: "rest", secs, next: nxt.item });
    }
  });
  return steps;
}

export function itemSeconds(item: Item) {
  const base = item.secs ?? (item.reps ?? 10) * SEC_PER_REP;
  return item.side ? base * 2 : base;
}

export function estimate(steps: Step[]) {
  let secs = 10;
  let workSecs = 0;
  for (const s of steps) {
    if (s.kind === "rest") secs += s.secs;
    else {
      const d = itemSeconds(s.item);
      secs += d + 5;
      if (s.phase === "main") workSecs += d;
    }
  }
  return { minutes: Math.round(secs / 60), workSecs };
}

/** rough kcal: MET × kg × hours */
export function kcal(minutes: number, style: Workout["style"], kg = 70) {
  const met = style === "hiit" ? 8 : 5;
  return Math.round(met * kg * (minutes / 60));
}

export const repLabel = (i: Pick<Item, "reps" | "secs" | "side">) =>
  (i.secs ? `${i.secs}s` : `×${i.reps}`) + (i.side ? " / side" : "");

/** "3 × 10 reps", "3 × 30s / side" */
export const setsLabel = (sets: number, i: Pick<Item, "reps" | "secs" | "side">) =>
  `${sets} × ${i.secs ? `${i.secs}s` : `${i.reps} reps`}${i.side ? " / side" : ""}`;

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
