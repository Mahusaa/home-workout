"""Build exercise demo animations + catalog from free-exercise-db (Unlicense / public domain).

Usage:  python -I scripts/build_assets.py            (run from the project root)

For each exercise id below it downloads the two pose photos (start / end) and turns
them into a looping eased animation:
    public/ex/<slug>.webp      animated WebP used by the app
    public/ex/gif/<slug>.gif   same loop as GIF (for sharing / other tools)
    public/ex/thumb/<slug>.webp  still thumbnail
and writes src/data/exercises.json (name, muscles, equipment, instructions).

To use your own demo for an exercise, just replace public/ex/<slug>.webp
(an animated WebP or a GIF renamed .webp both work in browsers).
"""
import io
import json
import math
import os
import re
import sys
import urllib.request

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DB_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json"
IMG_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/"
CACHE = os.path.join(ROOT, "scripts", ".cache")

# id -> optional display-name override
EXERCISES = {
    # dumbbell
    "Dumbbell_Floor_Press": None,
    "One-Arm_Dumbbell_Row": None,
    "Bent_Over_Two-Dumbbell_Row": "Bent-Over Dumbbell Row",
    "Dumbbell_Shoulder_Press": None,
    "Seated_Dumbbell_Press": "Seated Shoulder Press",
    "Arnold_Dumbbell_Press": "Arnold Press",
    "Side_Lateral_Raise": "Lateral Raise",
    "Front_Two-Dumbbell_Raise": "Front Raise",
    "Reverse_Flyes": "Reverse Fly",
    "Dumbbell_Flyes": "Dumbbell Fly",
    "Bent-Arm_Dumbbell_Pullover": "Dumbbell Pullover",
    "Standing_Dumbbell_Upright_Row": "Upright Row",
    "Dumbbell_Shrug": None,
    "Standing_Dumbbell_Triceps_Extension": "Overhead Triceps Extension",
    "Hammer_Curls": "Hammer Curl",
    "Dumbbell_Bicep_Curl": "Biceps Curl",
    "Concentration_Curls": "Concentration Curl",
    "Dumbbell_Squat": None,
    "Plie_Dumbbell_Squat": "Sumo Dumbbell Squat",
    "Dumbbell_Lunges": "Dumbbell Lunge",
    "Dumbbell_Rear_Lunge": "Dumbbell Reverse Lunge",
    "Split_Squat_with_Dumbbells": "Dumbbell Split Squat",
    "Stiff-Legged_Dumbbell_Deadlift": "Romanian Deadlift",
    "Dumbbell_Step_Ups": "Dumbbell Step-Up",
    "Standing_Dumbbell_Calf_Raise": "Dumbbell Calf Raise",
    "Spell_Caster": "Dumbbell Spell Caster",
    # bodyweight
    "Pushups": "Push-Up",
    "Incline_Push-Up": "Incline Push-Up",
    "Push-Up_Wide": "Wide Push-Up",
    "Push-Ups_-_Close_Triceps_Position": "Diamond Push-Up",
    "Pushups_Close_and_Wide_Hand_Positions": "Close & Wide Push-Up",
    "Decline_Push-Up": "Decline Push-Up",
    "Bench_Dips": "Chair Dip",
    "Body_Tricep_Press": "Bodyweight Triceps Press",
    "Inverted_Row": "Table Row",
    "Superman": None,
    "Bodyweight_Squat": "Squat",
    "Bodyweight_Walking_Lunge": "Walking Lunge",
    "Freehand_Jump_Squat": "Jump Squat",
    "Split_Jump": "Split Jump",
    "Star_Jump": "Star Jump",
    "Knee_Tuck_Jump": "Tuck Jump",
    "Fast_Skipping": "Fast Skipping",
    "Mountain_Climbers": "Mountain Climber",
    "Step-up_with_Knee_Raise": "Step-Up with Knee Raise",
    "Butt_Lift_Bridge": "Glute Bridge",
    "Single_Leg_Glute_Bridge": "Single-Leg Glute Bridge",
    "Glute_Kickback": "Glute Kickback",
    "Plank": None,
    "Side_Bridge": "Side Plank",
    "Spider_Crawl": "Spider Crawl",
    "Crunches": "Crunch",
    "Reverse_Crunch": None,
    "Air_Bike": "Bicycle Crunch",
    "Russian_Twist": None,
    "Flutter_Kicks": "Flutter Kick",
    "Leg_Pull-In": "Leg Pull-In",
    # warm-up / stretch
    "Arm_Circles": None,
    "Shoulder_Circles": None,
    "Inchworm": None,
    "Worlds_Greatest_Stretch": "World's Greatest Stretch",
    "Standing_Toe_Touches": "Toe Touch",
    "Dynamic_Chest_Stretch": "Dynamic Chest Stretch",
    "Cat_Stretch": "Cat Stretch",
    "Childs_Pose": "Child's Pose",
    "Hamstring_Stretch": None,
    "Quad_Stretch": "Quad Stretch",
    "Triceps_Stretch": None,
    "Standing_Hip_Flexors": "Standing Hip Flexor Stretch",
    "Kneeling_Hip_Flexor": "Kneeling Hip Flexor Stretch",
}

W, H = 600, 400
HOLD_MS = 700      # pause on each pose
STEPS = 4          # in-between frames per transition (short = less ghosting)
STEP_MS = 55


def fetch(url: str, cache_name: str) -> bytes:
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, cache_name.replace("/", "__"))
    if os.path.exists(path):
        with open(path, "rb") as f:
            return f.read()
    req = urllib.request.Request(url, headers={"User-Agent": "home-workout-asset-builder"})
    with urllib.request.urlopen(req, timeout=60) as r:
        data = r.read()
    with open(path, "wb") as f:
        f.write(data)
    return data


def fit(img: Image.Image) -> Image.Image:
    img = img.convert("RGB")
    canvas = Image.new("RGB", (W, H), (255, 255, 255))
    img.thumbnail((W, H), Image.LANCZOS)
    canvas.paste(img, ((W - img.width) // 2, (H - img.height) // 2))
    return canvas


def ease(t: float) -> float:
    return 0.5 - 0.5 * math.cos(math.pi * t)


def build_loop(a: Image.Image, b: Image.Image):
    frames, durs = [a], [HOLD_MS]
    for i in range(1, STEPS + 1):
        frames.append(Image.blend(a, b, ease(i / (STEPS + 1))))
        durs.append(STEP_MS)
    frames.append(b)
    durs.append(HOLD_MS)
    for i in range(1, STEPS + 1):
        frames.append(Image.blend(b, a, ease(i / (STEPS + 1))))
        durs.append(STEP_MS)
    return frames, durs


def slug(eid: str) -> str:
    return re.sub(r"-+", "-", eid.lower().replace("_", "-"))


def main() -> None:
    db = {x["id"]: x for x in json.loads(fetch(DB_URL, "exercises.json"))}
    out_dir = os.path.join(ROOT, "public", "ex")
    for sub in ("", "gif", "thumb"):
        os.makedirs(os.path.join(out_dir, sub), exist_ok=True)

    catalog = []
    for eid, name in EXERCISES.items():
        x = db.get(eid)
        if not x or len(x.get("images", [])) < 2:
            print("skip (no images):", eid, file=sys.stderr)
            continue
        s = slug(eid)
        a = fit(Image.open(io.BytesIO(fetch(IMG_URL + x["images"][0], x["images"][0]))))
        b = fit(Image.open(io.BytesIO(fetch(IMG_URL + x["images"][1], x["images"][1]))))
        frames, durs = build_loop(a, b)

        frames[0].save(os.path.join(out_dir, f"{s}.webp"), save_all=True, append_images=frames[1:],
                       duration=durs, loop=0, quality=74, method=4)
        gif_frames = [f.resize((400, 267), Image.LANCZOS).quantize(colors=128, method=Image.MEDIANCUT)
                      for f in frames]
        gif_frames[0].save(os.path.join(out_dir, "gif", f"{s}.gif"), save_all=True,
                           append_images=gif_frames[1:], duration=durs, loop=0, optimize=True, disposal=1)
        a.resize((240, 160), Image.LANCZOS).save(os.path.join(out_dir, "thumb", f"{s}.webp"), quality=75)

        catalog.append({
            "id": s,
            "name": name or x["name"],
            "equipment": "dumbbell" if x["equipment"] == "dumbbell" else "none",
            "level": x["level"],
            "category": x["category"],
            "primary": x["primaryMuscles"],
            "secondary": x["secondaryMuscles"],
            "instructions": x["instructions"],
            "source": eid,
        })
        print("ok", s)

    data_dir = os.path.join(ROOT, "src", "data")
    os.makedirs(data_dir, exist_ok=True)
    with open(os.path.join(data_dir, "exercises.json"), "w", encoding="utf-8") as f:
        json.dump(catalog, f, ensure_ascii=False, indent=1)
    print(f"done: {len(catalog)} exercises")


if __name__ == "__main__":
    main()
