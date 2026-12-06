import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { currentUser } from "@/lib/auth";

type In = { clientId: string; workout: string; date: string; minutes: number; kcal: number };

async function snapshot(userId: string) {
  const [s] = await db.select().from(schema.settings).where(eq(schema.settings.userId, userId)).limit(1);
  const h = await db.select().from(schema.history).where(eq(schema.history.userId, userId)).orderBy(schema.history.doneAt);
  return {
    settings: s?.data ?? null,
    settingsUpdatedAt: s?.updatedAt ?? null,
    history: h.map((r) => ({ clientId: r.clientId, workout: r.workout, date: r.doneAt.toISOString(), minutes: r.minutes, kcal: r.kcal })),
  };
}

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await snapshot(user.id));
}

/** push local settings + any sessions the server hasn't seen; returns the merged state */
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));

  if (body.settings && typeof body.settings === "object") {
    await db
      .insert(schema.settings)
      .values({ userId: user.id, data: body.settings })
      .onConflictDoUpdate({ target: schema.settings.userId, set: { data: body.settings, updatedAt: sql`now()` } });
  }

  const rows: In[] = Array.isArray(body.history) ? body.history.slice(0, 500) : [];
  const valid = rows.filter(
    (r) =>
      typeof r.clientId === "string" && r.clientId.length <= 64 &&
      typeof r.workout === "string" && r.workout.length <= 40 &&
      !Number.isNaN(Date.parse(r.date)) &&
      Number.isFinite(r.minutes) && Number.isFinite(r.kcal),
  );
  if (valid.length) {
    await db
      .insert(schema.history)
      .values(
        valid.map((r) => ({
          userId: user.id,
          clientId: r.clientId,
          workout: r.workout,
          doneAt: new Date(r.date),
          minutes: Math.max(0, Math.min(600, Math.round(r.minutes))),
          kcal: Math.max(0, Math.min(5000, Math.round(r.kcal))),
        })),
      )
      .onConflictDoNothing({ target: [schema.history.userId, schema.history.clientId] });
  }
  return NextResponse.json(await snapshot(user.id));
}
