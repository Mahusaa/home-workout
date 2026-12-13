import { EXERCISES, type Exercise } from "@/data/exercises";
import { LEVELS, WORKOUTS, type Level, type Move, type Workout } from "@/data/program";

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
  /** user picked a different exercise for this slot */
  custom?: boolean;
};

/** user's own exercise choices: `${workoutId}:${mainIndex}` → exercise id */
export type Swaps = Record<string, string>;
export const slotKey = (workoutId: string, i: number) => `${workoutId}:${i}`;

// moves done one side at a time, learned from the program
const SIDED = new Set(
  WORKOUTS.flatMap((w) => [...w.warmup, ...w.main, ...w.cooldown]).flatMap((m) => [
    ...(m.side ? [m.ex] : []),
    ...(m.swap?.side ? [m.swap.ex] : []),
  ]),
);

/** same kind of move that trains the same main muscle (and fits the equipment you have) */
export function alternativesFor(ex: Exercise, hasDumbbells: boolean) {
  const main = ex.muscles[0];
  return EXERCISES.filter(
    (e) =>
      e.id !== ex.id &&
      e.kind === ex.kind &&
      (hasDumbbells || e.equipment === "none") &&
      e.muscles.includes(main),
  ).sort(
    (a, b) =>
      Number(b.muscles[0] === main) - Number(a.muscles[0] === main) ||
      Number(b.muscles.includes(main)) - Number(a.muscles.includes(main)) ||
      a.name.localeCompare(b.name),
  );
}

export type Side = "left" | "right";
export type WorkStep = { kind: "work"; phase: Phase; item: Item; set: number; sets: number; block?: number; tag?: string; half?: Side };
export type Step =
  | WorkStep
  /** switch = to the superset partner, sides = same move, other side */
  | { kind: "rest"; secs: number; next: Item; switch?: boolean; sides?: boolean };

/** one-sided moves always start on the left, then the right */
export const SIDE_LABEL: Record<Side, string> = { left: "Left side", right: "Right side" };

/** short pause to move to the 2nd exercise of a superset */
export const SWITCH_SECS = 10;
const LETTERS = "ABCDEFGH";

/** `main` split into superset blocks (index lists). No `blocks` = one move per block. */
export function blocksOf(w: Workout): number[][] {
  const sizes = w.style === "strength" && w.blocks ? w.blocks : w.main.map(() => 1);
  const out: number[][] = [];
  let i = 0;
  for (const n of sizes) {
    out.push(Array.from({ length: n }, (_, k) => i + k).filter((x) => x < w.main.length));
    i += n;
  }
  while (i < w.main.length) out.push([i++]); // safety: leftovers become singles
  return out.filter((b) => b.length);
}

/** for the detail screen: [{ label: "Superset A" | null, items }] */
export function mainBlocks(w: Workout, level: Level, hasDumbbells: boolean, swaps?: Swaps) {
  const r = resolveWorkout(w, level, hasDumbbells, swaps);
  let letter = 0;
  return blocksOf(w).map((b) => ({
    label: b.length > 1 ? `Superset ${LETTERS[letter++]}` : null,
    items: b.map((i) => r.main[i]),
    idx: b,
  }));
}

/** "dirty time" assumptions: real minutes, not just time under tension */
export const TIMING = {
  // per-rep pace lives in TEMPO below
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

export function resolveWorkout(w: Workout, level: Level, hasDumbbells: boolean, swaps?: Swaps) {
  return {
    warmup: w.warmup.map((m) => resolve(m, level, hasDumbbells, "warmup")),
    main: w.main.map((m, i) => {
      const it = resolve(m, level, hasDumbbells, "main");
      const pick = swaps?.[slotKey(w.id, i)];
      const ex = pick ? getExercise(pick) : undefined;
      if (!ex || ex.id === it.ex.id || (!hasDumbbells && ex.equipment === "dumbbell")) return it;
      return { ...it, ex, side: SIDED.has(ex.id), swapped: false, custom: true };
    }),
    cooldown: w.cooldown.map((m) => resolve(m, level, hasDumbbells, "cooldown")),
  };
}

export const roundsFor = (w: Workout, level: Level) =>
  w.style === "hiit" ? Math.max(2, LEVELS[level].sets - 1) : LEVELS[level].sets;

/** rest after a set / round (strength) or after each move (HIIT) */
export const restFor = (w: Workout, level: Level, restOverride?: number) =>
  restOverride ?? (w.style === "hiit" ? Math.max(15, LEVELS[level].rest - 20) : LEVELS[level].rest);

export function buildSteps(w: Workout, level: Level, hasDumbbells: boolean, restOverride?: number, swaps?: Swaps): Step[] {
  const rest = restFor(w, level, restOverride);
  const r = resolveWorkout(w, level, hasDumbbells, swaps);
  const rounds = roundsFor(w, level);
  const work: WorkStep[] = [];

  r.warmup.forEach((item) => work.push({ kind: "work", phase: "warmup", item, set: 1, sets: 1 }));
  if (w.style === "hiit") {
    for (let s = 1; s <= rounds; s++)
      r.main.forEach((item) => work.push({ kind: "work", phase: "main", item, set: s, sets: rounds }));
  } else {
    let letter = 0;
    blocksOf(w).forEach((b, bi) => {
      const L = b.length > 1 ? LETTERS[letter++] : "";
      for (let s = 1; s <= rounds; s++)
        b.forEach((mi, j) =>
          work.push({ kind: "work", phase: "main", item: r.main[mi], set: s, sets: rounds, block: bi, tag: L ? `${L}${j + 1}` : undefined }),
        );
    });
  }
  r.cooldown.forEach((item) => work.push({ kind: "work", phase: "cooldown", item, set: 1, sets: 1 }));

  // one-sided moves become two steps: left, then right
  const split = work.flatMap((st): WorkStep[] =>
    st.item.side ? [{ ...st, half: "left" }, { ...st, half: "right" }] : [st],
  );

  const steps: Step[] = [];
  split.forEach((st, i) => {
    steps.push(st);
    const nxt = split[i + 1];
    if (!nxt) return;
    if (st.half === "left" && nxt.half === "right") {
      steps.push({ kind: "rest", secs: TIMING.switchSides, next: nxt.item, sides: true });
      return;
    }
    if (st.phase === "main" && nxt.phase === "main" && st.block !== undefined && st.block === nxt.block && st.set === nxt.set) {
      steps.push({ kind: "rest", secs: SWITCH_SECS, next: nxt.item, switch: true }); // superset: straight to the partner move
      return;
    }
    if (st.phase === "main" || (st.phase === "warmup" && nxt.phase === "main")) {
      const secs = st.phase === "main" && nxt.phase === "cooldown" ? 20 : rest;
      steps.push({ kind: "rest", secs, next: nxt.item });
    }
  });
  return steps;
}

/** seconds per rep (incl. the small pause between reps) */
const TEMPO: Record<string, number> = {
  inchworm: 5, "worlds-greatest-stretch": 6, "spider-crawl": 3.5, "decline-push-up": 3.5,
  "freehand-jump-squat": 2, "split-jump": 1.5, "star-jump": 1.2, "fast-skipping": 0.8,
  "mountain-climbers": 0.8, "russian-twist": 1.5, "flutter-kicks": 1, "air-bike": 1.5,
  crunches: 2.5, "reverse-crunch": 2.5, superman: 3, "arm-circles": 1.2, "shoulder-circles": 1.2,
};
export const tempo = (exId: string, kind?: string) => TEMPO[exId] ?? (kind === "cardio" ? 1.5 : 3);
/** seconds per rep for the live rep counter, after the user's speed setting */
export const repSecs = (item: Pick<Item, "ex">, speed = 1) => tempo(item.ex.id, item.ex.kind) / (speed || 1);

/** time for one side (or the whole thing for two-sided moves) */
export const oneSideSecs = (i: Pick<Item, "reps" | "secs" | "ex">, speed = 1) => i.secs ?? (i.reps ?? 10) * repSecs(i, speed);

/** how long one set takes (both sides for one-sided moves) */
export function workSecs(i: Pick<Item, "reps" | "secs" | "side" | "ex">) {
  const one = i.secs ?? (i.reps ?? 10) * tempo(i.ex.id, i.ex.kind);
  return i.side ? one * 2 + TIMING.switchSides : one;
}
const approx = (s: number) => (s < 120 ? `~${Math.max(5, Math.round(s / 5) * 5)}s` : `~${Math.round(s / 6) / 10} min`);

/** time actually spent doing one work step */
export const stepWorkSecs = (st: WorkStep, speed = 1) => {
  const one = oneSideSecs(st.item, speed);
  return st.item.side && !st.half ? one * 2 + TIMING.switchSides : one;
};

/**
 * Dirty-time estimate: work + rest + getting into position + switching sides +
 * the opening countdown. This is roughly what the clock on the wall will say.
 */
export function estimate(steps: Step[], speed = 1, withReady = true) {
  let secs = withReady ? TIMING.ready : 0;
  let prevEx = "";
  let afterSwitch = false;
  for (const s of steps) {
    if (s.kind === "rest") {
      secs += s.secs;
      afterSwitch = !!(s.switch || s.sides);
      continue;
    }
    secs += stepWorkSecs(s, speed);
    // the switch pause already is the transition time
    if (!afterSwitch) secs += s.item.ex.id === prevEx ? TIMING.sameExercise : TIMING.newExercise;
    afterSwitch = false;
    prevEx = s.item.ex.id;
  }
  return { minutes: Math.max(1, Math.round(secs / 60)), seconds: secs };
}

/** rough kcal from total (dirty) minutes: MET × kg × hours */
export function kcal(minutes: number, style: Workout["style"], kg = 70) {
  const met = style === "hiit" ? 7 : 4.5;
  return Math.round(met * kg * (minutes / 60));
}

/** "12× · ~35s", "30s / side" */
export const repLabel = (i: Pick<Item, "reps" | "secs" | "side" | "ex">) =>
  i.secs ? `${i.secs}s${i.side ? " / side" : ""}` : `${i.reps}×${i.side ? " / side" : ""} · ${approx(workSecs(i))}`;

/** "3 × 10 reps", "3 × 30s / side" */
export const setsLabel = (sets: number, i: Pick<Item, "reps" | "secs" | "side" | "ex">) =>
  `${sets} × ${i.secs ? `${i.secs}s` : `${i.reps} reps`}${i.side ? " / side" : ""}${i.secs ? "" : ` · ${approx(workSecs(i))} each`}`;

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
