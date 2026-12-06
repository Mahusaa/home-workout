# Home Workout

A mobile-first PWA: a 5-day home workout plan with 3 dumbbell days and 2 no-equipment days, moving exercise demos, and a light Apple-style glass UI.

| Day | Workout | Equipment |
|---|---|---|
| Mon | Upper Body | Dumbbell |
| Tue | Lower Body & Glutes | None |
| Thu | Push & Arms | Dumbbell |
| Fri | Legs & Back | Dumbbell |
| Sat | Full-Body HIIT & Abs | None |

- **3 levels**: change sets, reps, and rest. Turn off **"I have dumbbells"** and every dumbbell move switches to a bodyweight swap.
- **Workout player**: 10-second get-ready, rep or timed moves, rest screen with "next up", beeps and voice cues, vibration, and screen kept awake.
- **Progress**: stored on the device in localStorage. You get a weekly ring, a streak (rest days don't break it), and minutes and kcal totals.
- **PWA**: installable to the home screen. The service worker caches every animation and workout page, so it works offline.

## Run

```bash
bun install
bun run dev            # http://localhost:3000
bun run build && bun run start   # production (service worker on)
```

To test on a phone on the same Wi-Fi, open `http://<PC-IP>:3000`. To install it as an app, it needs HTTPS, which you get by deploying (Vercel etc.) or using a tunnel.

## Exercise animations

`scripts/build_assets.py` downloads the two pose photos for each exercise from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense, public domain) and builds:

- `public/ex/<id>.webp`: looping animation used by the app
- `public/ex/gif/<id>.gif`: the same loop as a GIF
- `public/ex/thumb/<id>.webp`: thumbnail
- `src/data/exercises.json`: names, muscles, and instructions

```bash
python -I scripts/build_assets.py   # add/rename exercises in the EXERCISES dict first
python -I scripts/make_icons.py     # PWA icons
```

**Using your own demos:** replace `public/ex/<id>.webp` with any animated WebP or GIF you have the rights to, keeping the same file name.

The program lives in `src/data/program.ts`, and the session and level logic in `src/lib/session.ts`.

## Accounts & database (Neon + Drizzle)
- Put `DATABASE_URL` in `.env.local` (see `.env.example`; never commit it).
- All tables are prefixed `workout_` because the database is **shared** with other apps.
- ⚠️ Never run `drizzle-kit push`: it tries to drop other apps' enums and sequences. Instead run `bun run db:generate`, review the SQL in `drizzle/`, then `bun run db:apply drizzle/<file>.sql` (the apply script refuses anything outside `workout_`).
- Create an account from the terminal (the password prompt is hidden): `bun run user:create <username> "Name"`. There is no public sign-up: this is the only way to add an account.
- Progress is kept locally (it works offline) and syncs to `workout_history` / `workout_settings` when you are signed in.
