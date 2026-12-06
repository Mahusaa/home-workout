import type { Anim, Pose } from "@/lib/rig";

// ---- reusable poses (world units, y-up, floor = 0, side view faces right) ----

const SS: Pose = { hip: [0, 79], t: 0, h: 0, a1: { a: 6, b: 10 }, a2: { a: -6, b: -2 }, l1: [3, 4], l2: [-3, 4] };
const FS: Pose = { hip: [0, 79], t: 0, h: 0, a1: { a: 6, b: 3 }, a2: { a: 6, b: 3 }, l1: [-11, 4], l2: [11, 4] };
const HANG = { a1: { a: 2, b: 2 }, a2: { a: -2, b: -2 } };

// high plank / push-up
const PU: Pose = { hip: [68, 38], t: 64, h: 0, a1: [113, 3], a2: [111, 3], l1: [0, 5], l2: [-2, 5] };
const PD: Pose = { hip: [75, 14], t: 83, h: -6 };

// lying on back, head right, knees up
const SUP: Pose = { hip: [0, 11], t: 90, h: 0, a1: [-6, 4], a2: [-4, 4], l1: [-36, 4], l2: [-32, 4], k1: true, k2: true };
// lying face down
const PR: Pose = { hip: [0, 11], t: 90, h: 0, a1: [110, 6], a2: [108, 6], l1: [-76, 6], l2: [-74, 6] };
// hands and knees
const TT: Pose = { hip: [0, 44], t: 72, h: 12, a1: [50, 3], a2: [47, 3], l1: [-36, 6], l2: [-34, 6], f1: 180, f2: 180 };

const SQUAT_LOW: Pose = { hip: [-22, 44], t: 38, h: -8 };
const LUNGE_A: Pose = { hip: [0, 46], t: 2, l1: [34, 4], l2: [-50, 8] };
const LUNGE_B: Pose = { hip: [0, 46], t: 2, l1: [-50, 8], l2: [34, 4] };

export const ANIMS: Record<string, Anim> = {
  // ---------------- warm-up / cool-down ----------------
  "arm-circles": {
    view: "front",
    beat: 320,
    hold: 0,
    frames: [{ ...FS, a1: [-70, 141], a2: [70, 141] }, { a1: [-70, 117], a2: [70, 117] }],
  },
  "shoulder-circles": {
    view: "side",
    mode: "loop",
    beat: 340,
    hold: 0,
    frames: [
      { ...SS, a1: { a: 10, b: 10 }, a2: { a: 190, b: 190 } },
      { a1: { a: 100, b: 100 }, a2: { a: 280, b: 280 } },
      { a1: { a: 190, b: 190 }, a2: { a: 10, b: 10 } },
      { a1: { a: 280, b: 280 }, a2: { a: 100, b: 100 } },
    ],
  },
  "dynamic-chest-stretch": {
    view: "front",
    beat: 550,
    hold: 120,
    frames: [{ ...FS, a1: [18, 132], a2: [-18, 128] }, { a1: [-70, 133], a2: [70, 133] }],
  },
  inchworm: {
    view: "side",
    mode: "loop",
    beat: 850,
    hold: 250,
    frames: [
      { ...SS, l1: [1, 4], l2: [-1, 4] },
      { hip: [0, 76], t: 155, h: 20, a1: [34, 3], a2: [31, 3] },
      { ...PU, l1: [1, 4], l2: [-1, 4] },
      { hip: [0, 76], t: 155, h: 20, a1: [34, 3], a2: [31, 3] },
    ],
  },
  "star-jump": {
    view: "front",
    beat: 330,
    hold: [80, 40],
    frames: [
      { ...FS, hip: [0, 70], a1: { a: 15, b: 10 }, a2: { a: 15, b: 10 }, l1: [-12, 4], l2: [12, 4] },
      { hip: [0, 80], a1: [-56, 178], a2: [56, 178], l1: [-34, 8], l2: [34, 8], lift: 22 },
    ],
  },
  "worlds-greatest-stretch": {
    view: "side",
    beat: 900,
    hold: 450,
    frames: [
      { ...SS },
      { hip: [0, 40], t: 68, h: -10, a1: [42, 3], a2: { a: 182, b: 182 }, l1: [46, 4], l2: [-60, 6] },
    ],
  },
  "standing-toe-touches": {
    view: "side",
    beat: 850,
    hold: 300,
    frames: [
      { ...SS, a1: { a: 172, b: 176 }, a2: { a: 168, b: 174 } },
      { hip: [-14, 79], t: 132, h: 25, a1: [16, 6], a2: [13, 6] },
    ],
  },
  "fast-skipping": {
    view: "side",
    mode: "loop",
    beat: 260,
    hold: 30,
    frames: [
      { ...SS, hip: [0, 82], lift: 5, a1: { a: -45, b: -20 }, a2: { a: 50, b: 120 }, l1: { a: 85, b: 5 }, l2: [-4, 6] },
      { a1: { a: 50, b: 120 }, a2: { a: -45, b: -20 }, l1: [-4, 6], l2: { a: 85, b: 5 } },
    ],
  },
  "triceps-stretch": {
    view: "front",
    mode: "loop",
    beat: 500,
    hold: 1400,
    frames: [
      { ...FS, a1: [4, 150], a2: [-20, 160] },
      { a1: [20, 160], a2: [-4, 150] },
    ],
  },
  "childs-pose": {
    view: "side",
    beat: 1400,
    hold: 300,
    frames: [
      { hip: [0, 26], t: 96, h: 10, a1: [98, 4], a2: [95, 4], l1: [-2, 4], l2: [-4, 4], f1: 180, f2: 180 },
      { hip: [-2, 28], t: 100 },
    ],
  },
  "cat-stretch": {
    view: "side",
    beat: 1200,
    hold: 300,
    frames: [
      { ...TT, arch: 9, h: 35 },
      { arch: -8, h: -25, hip: [0, 42] },
    ],
  },
  "quad-stretch": {
    view: "side",
    beat: 1600,
    hold: 200,
    frames: [
      { ...SS, l1: { a: 2, b: -168 }, l2: [0, 4], a1: [-8, 76], a2: { a: 20, b: 40 } },
      { t: 4 },
    ],
  },
  "hamstring-stretch": {
    view: "side",
    beat: 1300,
    hold: 400,
    frames: [
      { hip: [-8, 74], t: 45, h: 10, a1: [22, 48], a2: [20, 48], l1: [34, 4], l2: [-12, 4], f1: 40 },
      { t: 62, hip: [-10, 72] },
    ],
  },
  "kneeling-hip-flexor": {
    view: "side",
    beat: 1300,
    hold: 400,
    frames: [
      { hip: [0, 40], t: -4, h: 0, a1: [4, 50], a2: [2, 50], l1: [38, 4], l2: [-56, 4], f2: 180 },
      { hip: [7, 38], t: -8 },
    ],
  },
  "standing-hip-flexors": {
    view: "side",
    beat: 1300,
    hold: 400,
    frames: [
      { hip: [0, 60], t: -2, h: 0, a1: [4, 66], a2: [2, 66], l1: [36, 4], l2: [-50, 6] },
      { hip: [6, 56], t: -6 },
    ],
  },

  // ---------------- legs & glutes ----------------
  "bodyweight-squat": {
    view: "side",
    beat: 850,
    hold: [180, 120],
    frames: [
      { ...SS, a1: { a: 12, b: 14 }, a2: { a: 8, b: 10 } },
      { ...SQUAT_LOW, a1: { a: 88, b: 90 }, a2: { a: 84, b: 88 } },
    ],
  },
  "dumbbell-squat": {
    view: "side",
    db: "both",
    beat: 850,
    hold: [180, 120],
    frames: [{ ...SS, ...HANG }, { ...SQUAT_LOW, a1: { a: 4, b: 4 }, a2: { a: 0, b: 0 } }],
  },
  "bodyweight-walking-lunge": {
    view: "side",
    mode: "loop",
    beat: 650,
    hold: 150,
    frames: [
      { ...SS, a1: { a: -8, b: -4 }, a2: { a: 8, b: 4 } },
      { ...LUNGE_A },
      { hip: [0, 79], t: 0, l1: [3, 4], l2: [-3, 4] },
      { ...LUNGE_B },
    ],
  },
  "split-squat-with-dumbbells": {
    view: "side",
    db: "both",
    beat: 850,
    hold: 150,
    frames: [{ ...SS, ...HANG, hip: [0, 64], l1: [34, 4], l2: [-50, 8] }, { hip: [0, 44] }],
  },
  "step-up-with-knee-raise": {
    view: "side",
    props: [{ k: "box", x: 16, w: 52, h: 30 }],
    beat: 750,
    hold: [150, 250],
    frames: [
      { ...SS, hip: [0, 66], t: 14, l1: [36, 34], l2: [-6, 4], a1: { a: -25, b: -10 }, a2: { a: 30, b: 60 } },
      { hip: [34, 106], t: 0, l1: [38, 34], l2: { a: 95, b: 5 }, a1: { a: 40, b: 100 }, a2: { a: -35, b: -20 } },
    ],
  },
  "dumbbell-step-ups": {
    view: "side",
    db: "both",
    props: [{ k: "box", x: 16, w: 52, h: 30 }],
    beat: 750,
    hold: [150, 250],
    frames: [
      { ...SS, ...HANG, hip: [0, 66], t: 14, l1: [36, 34], l2: [-6, 4] },
      { hip: [34, 106], t: 0, l1: [38, 34], l2: [28, 34] },
    ],
  },
  "butt-lift-bridge": {
    view: "side",
    beat: 750,
    hold: [150, 350],
    frames: [{ ...SUP }, { hip: [0, 40], t: 121, h: -35 }],
  },
  "single-leg-glute-bridge": {
    view: "side",
    beat: 750,
    hold: [150, 350],
    frames: [{ ...SUP, l1: [-58, 34] }, { hip: [0, 40], t: 121, h: -35, l1: [-62, 62] }],
  },
  "glute-kickback": {
    view: "side",
    beat: 650,
    hold: [120, 220],
    frames: [{ ...TT }, { l1: { a: -108, b: -112 }, f1: null }],
  },
  "stiff-legged-dumbbell-deadlift": {
    view: "side",
    db: "both",
    beat: 900,
    hold: [150, 200],
    frames: [{ ...SS, ...HANG }, { hip: [-20, 77], t: 82, h: -15 }],
  },
  "standing-dumbbell-calf-raise": {
    view: "side",
    db: "both",
    beat: 600,
    hold: [150, 300],
    frames: [
      { ...SS, ...HANG, f1: 0, f2: 0 },
      { hip: [0, 88], l1: [3, 13], l2: [-3, 13], f1: -55, f2: -55 },
    ],
  },

  // ---------------- chest / push ----------------
  pushups: { view: "side", beat: 650, hold: [120, 100], frames: [{ ...PU }, { ...PD }] },
  "push-up-wide": { view: "side", beat: 650, hold: [120, 100], frames: [{ ...PU, a1: [117, 3], a2: [115, 3] }, { ...PD }] },
  "push-ups-close-triceps-position": {
    view: "side",
    beat: 650,
    hold: [120, 100],
    frames: [{ ...PU, a1: [108, 3], a2: [106, 3] }, { ...PD }],
  },
  "pushups-close-and-wide-hand-positions": {
    view: "side",
    mode: "loop",
    beat: 600,
    hold: 100,
    frames: [{ ...PU, a1: [108, 3], a2: [106, 3] }, { ...PD }, { ...PU, a1: [117, 3], a2: [115, 3] }, { ...PD }],
  },
  "incline-push-up": {
    view: "side",
    props: [{ k: "box", x: 76, w: 40, h: 38 }],
    beat: 650,
    hold: [120, 100],
    frames: [
      { hip: [52.6, 59.9], t: 44, h: 0, a1: [87, 40], a2: [85, 40], l1: [0, 5], l2: [-2, 5] },
      { hip: [70.5, 33.3], t: 68 },
    ],
  },
  "body-tricep-press": {
    view: "side",
    props: [{ k: "box", x: 76, w: 40, h: 38 }],
    beat: 650,
    hold: [120, 100],
    frames: [
      { hip: [52.6, 59.9], t: 44, h: 0, a1: [86, 40], a2: [84, 40], l1: [0, 5], l2: [-2, 5] },
      { hip: [66, 40], t: 60 },
    ],
  },
  "decline-push-up": {
    view: "side",
    props: [{ k: "box", x: -18, w: 36, h: 34 }],
    beat: 650,
    hold: [120, 100],
    frames: [
      { hip: [74.7, 51.9], t: 80, h: 0, a1: [124, 3], a2: [122, 3], l1: [0, 38], l2: [-2, 38] },
      { hip: [75.4, 28.4], t: 97, h: -10 },
    ],
  },
  "bench-dips": {
    view: "side",
    props: [{ k: "box", x: -44, w: 40, h: 40 }],
    beat: 700,
    hold: [120, 100],
    frames: [{ hip: [-1, 50], t: 2, h: 0, a1: [-6, 42], a2: [-8, 42], l1: [50, 4], l2: [46, 4] }, { hip: [-1, 24] }],
  },
  "dumbbell-floor-press": {
    view: "side",
    db: "both",
    beat: 700,
    hold: [120, 120],
    frames: [
      { ...SUP, a1: [44, 34], a2: [42, 34], e1: true, e2: true },
      { a1: { a: 180, b: 180 }, a2: { a: 178, b: 178 } },
    ],
  },
  "dumbbell-shoulder-press": {
    view: "front",
    db: "both",
    beat: 700,
    hold: [100, 150],
    frames: [{ ...FS, a1: [-26, 140], a2: [26, 140] }, { a1: [-20, 184], a2: [20, 184] }],
  },
  "arnold-dumbbell-press": {
    view: "front",
    db: "both",
    beat: 800,
    hold: [100, 150],
    frames: [
      { ...FS, a1: [-8, 140], a2: [8, 140], e1: true, e2: true },
      { a1: [-20, 184], a2: [20, 184], e1: false, e2: false },
    ],
  },
  "side-lateral-raise": {
    view: "front",
    db: "both",
    beat: 700,
    hold: [100, 200],
    frames: [
      { ...FS, a1: { a: 8, b: 6 }, a2: { a: 8, b: 6 } },
      { a1: { a: 88, b: 92 }, a2: { a: 88, b: 92 } },
    ],
  },
  "front-two-dumbbell-raise": {
    view: "side",
    db: "both",
    beat: 700,
    hold: [100, 200],
    frames: [
      { ...SS, a1: { a: 4, b: 4 }, a2: { a: -2, b: -2 } },
      { a1: { a: 90, b: 92 }, a2: { a: 86, b: 88 } },
    ],
  },
  "standing-dumbbell-triceps-extension": {
    view: "side",
    db: "both",
    beat: 700,
    hold: [120, 150],
    frames: [
      { ...SS, h: -5, a1: { a: 176, b: -10 }, a2: { a: 172, b: -14 } },
      { a1: { a: 178, b: 178 }, a2: { a: 174, b: 176 } },
    ],
  },

  // ---------------- back / pull / arms ----------------
  "inverted-row": {
    view: "side",
    props: [{ k: "table", x: 100, w: 70, h: 86 }],
    beat: 750,
    hold: [120, 200],
    frames: [
      { hip: [62, 20], t: 78, h: -5, a1: [110, 86], a2: [108, 86], e1: true, e2: true, l1: [-10, 4], l2: [-12, 4], f1: 80, f2: 80 },
      { hip: [58.7, 39], t: 63 },
    ],
  },
  "one-arm-dumbbell-row": {
    view: "side",
    db: "near",
    beat: 700,
    hold: [100, 200],
    frames: [
      { hip: [0, 72], t: 75, h: -10, a1: { a: 0, b: 0 }, a2: [30, 50], l1: [-20, 4], l2: [24, 4] },
      { a1: [28, 68] },
    ],
  },
  "bent-over-two-dumbbell-row": {
    view: "side",
    db: "both",
    beat: 700,
    hold: [100, 200],
    frames: [
      { hip: [-6, 72], t: 70, h: -10, a1: { a: 0, b: 0 }, a2: { a: 0, b: 0 }, l1: [3, 4], l2: [-1, 4] },
      { a1: [22, 62], a2: [20, 62] },
    ],
  },
  "reverse-flyes": {
    view: "side",
    db: "both",
    beat: 750,
    hold: [100, 200],
    frames: [
      { hip: [-6, 72], t: 70, h: -10, a1: { a: 2, b: 4 }, a2: { a: -2, b: 2 }, l1: [3, 4], l2: [-1, 4] },
      { a1: { a: -70, b: -74 }, a2: { a: -66, b: -70 } },
    ],
  },
  "bent-arm-dumbbell-pullover": {
    view: "side",
    db: "near",
    beat: 1000,
    hold: [150, 250],
    frames: [
      { ...SUP, a1: { a: 178, b: 178 }, a2: { a: 176, b: 176 } },
      { a1: { a: 98, b: 100 }, a2: { a: 96, b: 98 } },
    ],
  },
  superman: {
    view: "side",
    beat: 900,
    hold: [200, 500],
    frames: [{ ...PR }, { t: 84, h: -15, arch: -5, a1: [106, 28], a2: [104, 26], l1: [-73, 24], l2: [-71, 22] }],
  },
  "hammer-curls": {
    view: "side",
    db: "both",
    beat: 650,
    hold: [100, 180],
    frames: [{ ...SS, ...HANG }, { a1: { a: 8, b: 150 }, a2: { a: 4, b: 146 } }],
  },
  "reverse-curl": {
    view: "side",
    db: "both",
    beat: 750,
    hold: [100, 220],
    frames: [{ ...SS, ...HANG }, { a1: { a: 10, b: 135 }, a2: { a: 6, b: 131 } }],
  },
  "upright-row": {
    view: "front",
    db: "both",
    beat: 750,
    hold: [100, 220],
    frames: [
      { ...FS, a1: { a: 6, b: -4 }, a2: { a: 6, b: -4 } },
      { a1: { a: 78, b: -105 }, a2: { a: 78, b: -105 } },
    ],
  },
  "dumbbell-bicep-curl": {
    view: "side",
    db: "both",
    mode: "loop",
    beat: 600,
    hold: 120,
    frames: [
      { ...SS, ...HANG },
      { a1: { a: 8, b: 150 } },
      { a1: { a: 2, b: 2 } },
      { a2: { a: 4, b: 146 } },
    ],
  },
  "concentration-curls": {
    view: "side",
    db: "near",
    props: [{ k: "box", x: -34, w: 40, h: 44 }],
    beat: 650,
    hold: [100, 180],
    frames: [
      { hip: [-6, 50], t: 48, h: 15, a1: { a: 16, b: 4 }, a2: [34, 50], l1: [42, 4], l2: [38, 4] },
      { a1: { a: 16, b: 150 } },
    ],
  },

  // ---------------- core ----------------
  plank: {
    view: "side",
    beat: 1600,
    hold: 300,
    frames: [{ hip: [74, 22.5], t: 77, h: 0, a1: [150, 5], a2: [147, 5], l1: [0, 5], l2: [-3, 5] }, { hip: [74, 24] }],
  },
  "side-bridge": {
    view: "front",
    beat: 1300,
    hold: 300,
    frames: [
      { hip: [0, 25], t: 72, h: 0, a1: { a: 180, b: 180 }, a2: [70, 4], l1: { a: 72, b: 72 }, l2: { a: -72, b: -72 } },
      { hip: [0, 30], t: 70 },
    ],
  },
  crunches: {
    view: "side",
    beat: 600,
    hold: [120, 200],
    frames: [
      { ...SUP, a1: [60, 22], a2: [58, 22], e1: true, e2: true },
      { t: 62, arch: 6, h: 10, a1: [52, 48], a2: [50, 48] },
    ],
  },
  "air-bike": {
    view: "side",
    mode: "loop",
    beat: 360,
    hold: 60,
    frames: [
      { ...SUP, t: 64, arch: 5, h: 10, a1: [52, 47], a2: [50, 47], e1: true, e2: true, l1: [-14, 34], l2: [-72, 26] },
      { l1: [-72, 26], l2: [-14, 34] },
    ],
  },
  "reverse-crunch": {
    view: "side",
    beat: 600,
    hold: [120, 200],
    frames: [{ ...SUP, l1: [-44, 34], l2: [-41, 34] }, { hip: [0, 18], t: 96, l1: [14, 58], l2: [16, 56] }],
  },
  "russian-twist": {
    view: "side",
    beat: 450,
    hold: [80, 80],
    frames: [
      { hip: [0, 11], t: -35, h: 15, arch: 5, l1: [46, 22], l2: [43, 22], a1: [36, 50], a2: [34, 50] },
      { a1: [14, 22], a2: [12, 22], t: -30 },
    ],
  },
  "flutter-kicks": {
    view: "side",
    beat: 260,
    hold: 20,
    frames: [
      { ...SUP, t: 84, h: 12, l1: { a: -100, b: -100 }, l2: { a: -116, b: -116 } },
      { l1: { a: -116, b: -116 }, l2: { a: -100, b: -100 } },
    ],
  },

  // ---------------- cardio / HIIT ----------------
  "freehand-jump-squat": {
    view: "side",
    beat: 420,
    hold: [120, 40],
    frames: [
      { ...SS, ...SQUAT_LOW, a1: { a: -35, b: -25 }, a2: { a: -40, b: -30 } },
      { hip: [0, 80], t: 0, h: 0, a1: { a: 160, b: 168 }, a2: { a: 150, b: 160 }, l1: [2, 4], l2: [-2, 4], lift: 26, f1: -60, f2: -60 },
    ],
  },
  "mountain-climbers": {
    view: "side",
    mode: "loop",
    beat: 240,
    hold: 30,
    frames: [{ ...PU, l1: [60, 12], l2: [0, 5] }, { l1: [0, 5], l2: [60, 12] }],
  },
  "split-jump": {
    view: "side",
    mode: "loop",
    beat: 320,
    hold: 40,
    frames: [
      { ...SS, ...LUNGE_A, a1: { a: -30, b: -10 }, a2: { a: 40, b: 80 } },
      { hip: [0, 74], lift: 16, a1: { a: 5, b: 10 }, a2: { a: 5, b: 10 }, l1: [10, 6], l2: [-10, 6] },
      { ...LUNGE_B, lift: 0, a1: { a: 40, b: 80 }, a2: { a: -30, b: -10 } },
      { hip: [0, 74], lift: 16, a1: { a: 5, b: 10 }, a2: { a: 5, b: 10 }, l1: [-10, 6], l2: [10, 6] },
    ],
  },
  "spider-crawl": {
    view: "side",
    mode: "loop",
    beat: 380,
    hold: 60,
    frames: [
      { ...PU, l1: [60, 12], l2: [0, 5] },
      { ...PD, l1: [0, 5], l2: [-2, 5] },
      { ...PU, l1: [0, 5], l2: [60, 12] },
      { ...PD, l1: [0, 5], l2: [-2, 5] },
    ],
  },
};
