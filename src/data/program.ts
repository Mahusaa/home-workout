export type Equipment = "dumbbell" | "none";

/** One exercise inside a workout. reps OR secs. `side` = per side. `swap` = no-dumbbell alternative. */
export type Move = {
  ex: string;
  reps?: number;
  secs?: number;
  side?: boolean;
  swap?: { ex: string; reps?: number; secs?: number; side?: boolean };
};

export type Workout = {
  id: string;
  weekday: number; // 0 = Sun … 6 = Sat
  title: string;
  focus: string;
  equipment: Equipment;
  style: "strength" | "hiit";
  tint: string; // accent for the card
  /** superset grouping of `main`, as consecutive block sizes (e.g. [2,2,2,1]); omitted = straight sets */
  blocks?: number[];
  warmup: Move[];
  main: Move[];
  cooldown: Move[];
};

export type Level = "beginner" | "intermediate" | "advanced";

export const LEVELS: Record<Level, { label: string; sets: number; repMul: number; secMul: number; rest: number }> = {
  beginner: { label: "Beginner", sets: 2, repMul: 0.8, secMul: 0.75, rest: 45 },
  intermediate: { label: "Intermediate", sets: 3, repMul: 1, secMul: 1, rest: 40 },
  advanced: { label: "Advanced", sets: 4, repMul: 1.25, secMul: 1.25, rest: 30 },
};

const t = (ex: string, secs = 30): Move => ({ ex, secs });
/** countable warm-up move: reps instead of a timer */
const r = (ex: string, reps: number, side?: boolean): Move => ({ ex, reps, ...(side ? { side } : {}) });

export const WORKOUTS: Workout[] = [
  {
    id: "upper",
    weekday: 1,
    title: "Upper Body",
    focus: "Chest · Back · Shoulders",
    equipment: "dumbbell",
    style: "strength",
    tint: "#0A84FF",
    warmup: [t("arm-circles"), t("shoulder-circles"), t("dynamic-chest-stretch"), r("inchworm", 5)],
    blocks: [2, 2, 2, 2],
    main: [
      // A: push + pull
      { ex: "dumbbell-floor-press", reps: 10, swap: { ex: "pushups", reps: 10 } },
      { ex: "one-arm-dumbbell-row", reps: 10, side: true, swap: { ex: "inverted-row", reps: 10 } },
      // B: shoulders + back
      { ex: "dumbbell-shoulder-press", reps: 10, swap: { ex: "decline-push-up", reps: 8 } },
      { ex: "bent-over-two-dumbbell-row", reps: 12, swap: { ex: "superman", reps: 12 } },
      // C: delts + arms
      { ex: "side-lateral-raise", reps: 12, swap: { ex: "push-up-wide", reps: 10 } },
      { ex: "hammer-curls", reps: 12, swap: { ex: "push-ups-close-triceps-position", reps: 8 } },
      // D: shoulders + core
      { ex: "upright-row", reps: 12, swap: { ex: "push-up-wide", reps: 10 } },
      { ex: "plank", secs: 40 },
    ],
    cooldown: [t("triceps-stretch"), t("childs-pose"), t("cat-stretch")],
  },
  {
    id: "lower",
    weekday: 2,
    title: "Lower Body & Glutes",
    focus: "Quads · Glutes · Core",
    equipment: "none",
    style: "strength",
    tint: "#30B0C7",
    warmup: [r("star-jump", 25), r("worlds-greatest-stretch", 3, true), r("standing-toe-touches", 10)],
    blocks: [2, 2, 2, 1],
    main: [
      // A: quads + glutes
      { ex: "bodyweight-squat", reps: 15 },
      { ex: "butt-lift-bridge", reps: 15 },
      // B
      { ex: "bodyweight-walking-lunge", reps: 10, side: true },
      { ex: "glute-kickback", reps: 12, side: true },
      // C
      { ex: "step-up-with-knee-raise", reps: 10, side: true },
      { ex: "single-leg-glute-bridge", reps: 10, side: true },
      { ex: "side-bridge", secs: 25, side: true },
    ],
    cooldown: [t("quad-stretch"), t("hamstring-stretch"), t("kneeling-hip-flexor")],
  },
  {
    id: "push",
    weekday: 4,
    title: "Push & Arms",
    focus: "Chest · Shoulders · Arms",
    equipment: "dumbbell",
    style: "strength",
    tint: "#5E5CE6",
    warmup: [t("arm-circles"), t("dynamic-chest-stretch"), r("inchworm", 5)],
    blocks: [2, 2, 2, 2],
    main: [
      // A: chest + biceps
      { ex: "pushups", reps: 12 },
      { ex: "dumbbell-bicep-curl", reps: 12, swap: { ex: "inverted-row", reps: 10 } },
      // B
      { ex: "dumbbell-floor-press", reps: 10, swap: { ex: "pushups-close-and-wide-hand-positions", reps: 10 } },
      { ex: "concentration-curls", reps: 10, side: true, swap: { ex: "superman", reps: 12 } },
      // C: shoulders + triceps
      { ex: "arnold-dumbbell-press", reps: 10, swap: { ex: "decline-push-up", reps: 8 } },
      { ex: "bench-dips", reps: 12 },
      // D
      { ex: "front-two-dumbbell-raise", reps: 12, swap: { ex: "incline-push-up", reps: 12 } },
      { ex: "standing-dumbbell-triceps-extension", reps: 12, swap: { ex: "body-tricep-press", reps: 10 } },
    ],
    cooldown: [t("triceps-stretch"), t("dynamic-chest-stretch"), t("childs-pose")],
  },
  {
    id: "legs-back",
    weekday: 5,
    title: "Legs & Back",
    focus: "Hamstrings · Quads · Back",
    equipment: "dumbbell",
    style: "strength",
    tint: "#FF9F0A",
    warmup: [r("worlds-greatest-stretch", 3, true), r("standing-toe-touches", 10), t("cat-stretch")],
    blocks: [2, 2, 2, 2],
    main: [
      // A: legs + upper back
      { ex: "dumbbell-squat", reps: 12, swap: { ex: "bodyweight-squat", reps: 18 } },
      { ex: "reverse-flyes", reps: 12, swap: { ex: "superman", reps: 15 } },
      // B: hinge + lats
      { ex: "stiff-legged-dumbbell-deadlift", reps: 12, swap: { ex: "single-leg-glute-bridge", reps: 12, side: true } },
      { ex: "bent-arm-dumbbell-pullover", reps: 12, swap: { ex: "inverted-row", reps: 10 } },
      // C
      { ex: "split-squat-with-dumbbells", reps: 10, side: true, swap: { ex: "bodyweight-walking-lunge", reps: 12, side: true } },
      { ex: "standing-dumbbell-calf-raise", reps: 15, swap: { ex: "star-jump", reps: 25 } },
      // D: legs + forearms
      { ex: "dumbbell-step-ups", reps: 10, side: true, swap: { ex: "step-up-with-knee-raise", reps: 12, side: true } },
      { ex: "reverse-curl", reps: 12, swap: { ex: "inverted-row", reps: 10 } },
    ],
    cooldown: [t("hamstring-stretch"), t("quad-stretch"), t("standing-hip-flexors")],
  },
  {
    id: "hiit",
    weekday: 6,
    title: "Full-Body HIIT & Abs",
    focus: "Cardio · Core",
    equipment: "none",
    style: "hiit",
    tint: "#FF375F",
    warmup: [t("fast-skipping"), t("arm-circles"), r("worlds-greatest-stretch", 3, true)],
    main: [
      // countable moves are reps (alternating moves count both sides); ~30s each at normal pace
      { ex: "freehand-jump-squat", reps: 15 },
      { ex: "mountain-climbers", reps: 30 },
      { ex: "split-jump", reps: 20 },
      { ex: "star-jump", reps: 25 },
      { ex: "spider-crawl", reps: 8 },
      { ex: "crunches", reps: 12 },
      { ex: "air-bike", reps: 20 },
      { ex: "reverse-crunch", reps: 12 },
      { ex: "russian-twist", reps: 20 },
      { ex: "flutter-kicks", reps: 30 },
    ],
    cooldown: [t("childs-pose"), t("cat-stretch"), t("hamstring-stretch")],
  },
];

export const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const workoutFor = (weekday: number) => WORKOUTS.find((w) => w.weekday === weekday);
export const getWorkout = (id: string) => WORKOUTS.find((w) => w.id === id);

/** cover photo per workout (Unsplash License, credits in public/images/workouts/CREDITS.md) */
export const photoOf = (id: string) => `/images/workouts/${id}.webp`;
export const REST_PHOTO = "/images/workouts/rest.webp";
