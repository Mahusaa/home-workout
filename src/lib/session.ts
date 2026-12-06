import { EXERCISES, type Exercise } from "@/data/exercises";
import { LEVELS, type Level, type Move, type Workout } from "@/data/program";

export { EXERCISES, type Exercise };
const byId = new Map(EXERCISES.map((e) => [e.id, e]));

export const getExercise = (id: string): Exercise =>
  byId.get(id) ?? { id, name: id.replace(/-/g, " "), equipment: "none", kind: "strength", muscles: [], cues: [] };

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

/** "dirty time" assumptions: real minutes, not just time under tension */
export const TIMING = {
  secPerRep: 3.5, // tempo incl. small pauses
  ready: 10, // countdown before the first move
  newExercise: 15, // get into position / grab dumbbells
  sameExercise: 5, // re-set between sets
  switchSides: 5,
};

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

export const roundsFor = (w: Workout, level: Level) =>
  w.style === "hiit" ? Math.max(2, LEVELS[level].sets - 1) : LEVELS[level].sets;

export function buildSteps(w: Workout, level: Level, hasDumbbells: boolean, restOverride?: number): Step[] {
  const L = LEVELS[level];
  const rest = restOverride ?? (w.style === "hiit" ? Math.max(15, L.rest - 20) : L.rest);
  const r = resolveWorkout(w, level, hasDumbbells);
  const rounds = roundsFor(w, level);
  const work: Extract<Step, { kind: "work" }>[] = [];

  r.warmup.forEach((item) => work.push({ kind: "work", phase: "warmup", item, set: 1, sets: 1 }));
  if (w.style === "hiit") {
    for (let s = 1; s <= rounds; s++)
      r.main.forEach((item) => work.push({ kind: "work", phase: "main", item, set: s, sets: rounds }));
  } else {
    r.main.forEach((item) => {
      for (let s = 1; s <= rounds; s++) work.push({ kind: "work", phase: "main", item, set: s, sets: rounds });
    });
  }
  r.cooldown.forEach((item) => work.push({ kind: "work", phase: "cooldown", item, set: 1, sets: 1 }));

  const steps: Step[] = [];
  work.forEach((st, i) => {
    steps.push(st);
    const nxt = work[i + 1];
    if (!nxt) return;
    if (st.phase === "main" || (st.phase === "warmup" && nxt.phase === "main")) {
      const secs = st.phase === "main" && nxt.phase === "cooldown" ? 20 : rest;
      steps.push({ kind: "rest", secs, next: nxt.item });
    }
  });
  return steps;
}

/** time actually spent doing one work step (both sides) */
export function itemSeconds(item: Item) {
  const one = item.secs ?? (item.reps ?? 10) * TIMING.secPerRep;
  return item.side ? one * 2 + TIMING.switchSides : one;
}

/**
 * Dirty-time estimate: work + rest + getting into position + switching sides +
 * the opening countdown. This is roughly what the clock on the wall will say.
 */
export function estimate(steps: Step[]) {
  let secs = TIMING.ready;
  let prevEx = "";
  for (const s of steps) {
    if (s.kind === "rest") {
      secs += s.secs;
      continue;
    }
    secs += itemSeconds(s.item);
    secs += s.item.ex.id === prevEx ? TIMING.sameExercise : TIMING.newExercise;
    prevEx = s.item.ex.id;
  }
  return { minutes: Math.max(1, Math.round(secs / 60)), seconds: secs };
}

/** rough kcal from total (dirty) minutes: MET × kg × hours */
export function kcal(minutes: number, style: Workout["style"], kg = 70) {
  const met = style === "hiit" ? 7 : 4.5;
  return Math.round(met * kg * (minutes / 60));
}

export const repLabel = (i: Pick<Item, "reps" | "secs" | "side">) =>
  (i.secs ? `${i.secs}s` : `×${i.reps}`) + (i.side ? " / side" : "");

/** "3 × 10 reps", "3 × 30s / side" */
export const setsLabel = (sets: number, i: Pick<Item, "reps" | "secs" | "side">) =>
  `${sets} × ${i.secs ? `${i.secs}s` : `${i.reps} reps`}${i.side ? " / side" : ""}`;

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
