export type Group = "Chest" | "Back" | "Shoulders" | "Arms" | "Legs" | "Glutes" | "Core" | "Full body";
export type Kind = "strength" | "cardio" | "stretch";

export type Exercise = {
  id: string;
  name: string;
  equipment: "dumbbell" | "none";
  kind: Kind;
  muscles: Group[];
  cues: string[]; // 2–3 short form cues
};

type Row = [id: string, name: string, eq: "db" | "-", kind: Kind, muscles: Group[], cues: string[]];

const ROWS: Row[] = [
  // warm-up / stretch
  ["arm-circles", "Arm Circles", "-", "stretch", ["Shoulders"], ["Arms straight out", "Small circles, then bigger"]],
  ["shoulder-circles", "Big Arm Swings", "-", "stretch", ["Shoulders"], ["Swing arms in full circles", "Stay tall"]],
  ["dynamic-chest-stretch", "Chest Opener", "-", "stretch", ["Chest"], ["Hug in, then open wide", "Squeeze shoulder blades"]],
  ["inchworm", "Inchworm", "-", "stretch", ["Full body"], ["Walk hands out to plank", "Walk back, stand up"]],
  ["star-jump", "Star Jump", "-", "cardio", ["Full body"], ["Jump out wide", "Land soft, knees bent"]],
  ["worlds-greatest-stretch", "World's Greatest Stretch", "-", "stretch", ["Full body"], ["Deep lunge, hand down", "Reach other arm to the sky"]],
  ["standing-toe-touches", "Toe Touch", "-", "stretch", ["Legs"], ["Reach up, then fold", "Soft knees"]],
  ["fast-skipping", "High Knees", "-", "cardio", ["Full body"], ["Knees to hip height", "Pump your arms"]],
  ["triceps-stretch", "Triceps Stretch", "-", "stretch", ["Arms"], ["Hand behind head", "Gently pull the elbow"]],
  ["childs-pose", "Child's Pose", "-", "stretch", ["Back"], ["Sit back on heels", "Arms long, breathe"]],
  ["cat-stretch", "Cat–Cow", "-", "stretch", ["Back"], ["Round your back up", "Then drop belly, look up"]],
  ["quad-stretch", "Quad Stretch", "-", "stretch", ["Legs"], ["Heel to glute", "Knees together"]],
  ["hamstring-stretch", "Hamstring Stretch", "-", "stretch", ["Legs"], ["Heel forward, toes up", "Hinge at hips, flat back"]],
  ["kneeling-hip-flexor", "Kneeling Hip Flexor Stretch", "-", "stretch", ["Legs"], ["Back knee down", "Push hips forward"]],
  ["standing-hip-flexors", "Standing Hip Flexor Stretch", "-", "stretch", ["Legs"], ["Long stance", "Tuck hips, lean forward"]],

  // legs & glutes
  ["bodyweight-squat", "Squat", "-", "strength", ["Legs", "Glutes"], ["Sit hips back", "Chest up, knees out", "Heels down"]],
  ["dumbbell-squat", "Dumbbell Squat", "db", "strength", ["Legs", "Glutes"], ["Dumbbells at sides", "Sit back, chest up"]],
  ["bodyweight-walking-lunge", "Alternating Lunge", "-", "strength", ["Legs", "Glutes"], ["Big step", "Back knee near floor"]],
  ["split-squat-with-dumbbells", "Dumbbell Split Squat", "db", "strength", ["Legs", "Glutes"], ["Feet stay planted", "Drop straight down"]],
  ["step-up-with-knee-raise", "Step-Up + Knee Raise", "-", "strength", ["Legs", "Glutes"], ["Drive through front heel", "Lift the other knee"]],
  ["dumbbell-step-ups", "Dumbbell Step-Up", "db", "strength", ["Legs", "Glutes"], ["Whole foot on the step", "Stand tall at top"]],
  ["butt-lift-bridge", "Glute Bridge", "-", "strength", ["Glutes"], ["Feet flat, push hips up", "Squeeze at the top"]],
  ["single-leg-glute-bridge", "Single-Leg Bridge", "-", "strength", ["Glutes"], ["One leg up", "Hips level"]],
  ["glute-kickback", "Glute Kickback", "-", "strength", ["Glutes"], ["On hands and knees", "Kick heel up and back"]],
  ["stiff-legged-dumbbell-deadlift", "Romanian Deadlift", "db", "strength", ["Legs", "Glutes", "Back"], ["Push hips back", "Flat back, soft knees"]],
  ["standing-dumbbell-calf-raise", "Dumbbell Calf Raise", "db", "strength", ["Legs"], ["Rise onto toes", "Lower slowly"]],

  // chest / push
  ["pushups", "Push-Up", "-", "strength", ["Chest", "Arms"], ["Body straight", "Chest to floor"]],
  ["push-up-wide", "Wide Push-Up", "-", "strength", ["Chest"], ["Hands wider than shoulders", "Body straight"]],
  ["push-ups-close-triceps-position", "Diamond Push-Up", "-", "strength", ["Arms", "Chest"], ["Hands close together", "Elbows by your sides"]],
  ["pushups-close-and-wide-hand-positions", "Close & Wide Push-Up", "-", "strength", ["Chest", "Arms"], ["Alternate close and wide", "Body straight"]],
  ["incline-push-up", "Incline Push-Up", "-", "strength", ["Chest"], ["Hands on a chair or bed", "Body straight"]],
  ["body-tricep-press", "Incline Triceps Press", "-", "strength", ["Arms"], ["Hands close on a ledge", "Elbows point back"]],
  ["decline-push-up", "Decline Push-Up", "-", "strength", ["Chest", "Shoulders"], ["Feet on a chair", "Lower with control"]],
  ["bench-dips", "Chair Dip", "-", "strength", ["Arms"], ["Hands on chair edge", "Elbows bend straight back"]],
  ["dumbbell-floor-press", "Dumbbell Floor Press", "db", "strength", ["Chest", "Arms"], ["Lie on your back", "Press up, elbows touch floor"]],
  ["dumbbell-shoulder-press", "Shoulder Press", "db", "strength", ["Shoulders", "Arms"], ["Start at shoulders", "Press straight up"]],
  ["arnold-dumbbell-press", "Arnold Press", "db", "strength", ["Shoulders"], ["Start palms in front", "Rotate and press up"]],
  ["side-lateral-raise", "Lateral Raise", "db", "strength", ["Shoulders"], ["Raise to shoulder height", "Slight bend in elbows"]],
  ["front-two-dumbbell-raise", "Front Raise", "db", "strength", ["Shoulders"], ["Arms straight ahead", "Stop at shoulder height"]],
  ["standing-dumbbell-triceps-extension", "Overhead Triceps Extension", "db", "strength", ["Arms"], ["Elbows point up", "Lower behind head"]],

  // back / pull / arms
  ["inverted-row", "Table Row", "-", "strength", ["Back", "Arms"], ["Lie under a sturdy table", "Pull chest to the edge"]],
  ["one-arm-dumbbell-row", "One-Arm Dumbbell Row", "db", "strength", ["Back", "Arms"], ["Flat back", "Pull elbow to hip"]],
  ["bent-over-two-dumbbell-row", "Bent-Over Row", "db", "strength", ["Back"], ["Hinge forward", "Squeeze shoulder blades"]],
  ["reverse-flyes", "Reverse Fly", "db", "strength", ["Back", "Shoulders"], ["Hinge forward", "Lift arms out wide"]],
  ["bent-arm-dumbbell-pullover", "Dumbbell Pullover", "db", "strength", ["Back", "Chest"], ["Lie down, arms over chest", "Lower behind head"]],
  ["superman", "Superman", "-", "strength", ["Back"], ["Lie face down", "Lift arms and legs"]],
  ["hammer-curls", "Hammer Curl", "db", "strength", ["Arms"], ["Palms face in", "Elbows stay still"]],
  ["dumbbell-bicep-curl", "Alternating Curl", "db", "strength", ["Arms"], ["One arm at a time", "No swinging"]],
  ["reverse-curl", "Reverse Curl", "db", "strength", ["Arms"], ["Palms face down", "Elbows pinned to sides"]],
  ["upright-row", "Upright Row", "db", "strength", ["Shoulders", "Back"], ["Lead with the elbows", "Stop at chest height"]],
  ["concentration-curls", "Concentration Curl", "db", "strength", ["Arms"], ["Elbow on inner thigh", "Curl slowly"]],

  // core
  ["plank", "Plank", "-", "strength", ["Core"], ["Elbows under shoulders", "Body straight, squeeze glutes"]],
  ["side-bridge", "Side Plank", "-", "strength", ["Core"], ["Elbow under shoulder", "Hips up high"]],
  ["crunches", "Crunch", "-", "strength", ["Core"], ["Lift shoulders only", "Don't pull your neck"]],
  ["air-bike", "Bicycle Crunch", "-", "strength", ["Core"], ["Elbow to opposite knee", "Other leg long"]],
  ["reverse-crunch", "Reverse Crunch", "-", "strength", ["Core"], ["Knees to chest", "Lift hips slightly"]],
  ["russian-twist", "Russian Twist", "-", "strength", ["Core"], ["Lean back, feet up", "Twist side to side"]],
  ["flutter-kicks", "Flutter Kick", "-", "strength", ["Core"], ["Lower back flat", "Small fast kicks"]],

  // cardio / HIIT
  ["freehand-jump-squat", "Jump Squat", "-", "cardio", ["Legs", "Full body"], ["Squat down", "Explode up, land soft"]],
  ["mountain-climbers", "Mountain Climber", "-", "cardio", ["Core", "Full body"], ["High plank", "Drive knees fast"]],
  ["split-jump", "Split Jump", "-", "cardio", ["Legs"], ["Lunge, jump, switch", "Land soft"]],
  ["spider-crawl", "Spider Push-Up", "-", "cardio", ["Core", "Chest"], ["Knee to elbow", "Body low"]],
];

export const EXERCISES: Exercise[] = ROWS.map(([id, name, eq, kind, muscles, cues]) => ({
  id,
  name,
  equipment: eq === "db" ? "dumbbell" : "none",
  kind,
  muscles,
  cues,
}));

export const youtube = (name: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} exercise proper form`)}`;
