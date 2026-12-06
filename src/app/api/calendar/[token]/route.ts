import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { userFromToken } from "@/lib/calendar";
import { WORKOUTS, type Level } from "@/data/program";
import { buildSteps, estimate } from "@/lib/session";

const DAY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const pad = (n: number) => String(n).padStart(2, "0");
const esc = (s: string) => s.replace(/[\;,]/g, (c) => `\${c}`);

/** subscribable calendar: one weekly repeating event per scheduled day, with an alarm */
export async function GET(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const userId = userFromToken(token);
  if (!userId) return new Response("Not found", { status: 404 });

  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.userId, userId)).limit(1);
  const st = (row?.data ?? {}) as { schedule?: (string | null)[]; remindAt?: string | null; level?: Level; hasDumbbells?: boolean; rest?: number | null; swaps?: Record<string, string> };
  const schedule = st.schedule?.length === 7 ? st.schedule : Array.from({ length: 7 }, (_, d) => WORKOUTS.find((w) => w.weekday === d)?.id ?? null);
  const [hh, mm] = (st.remindAt ?? "06:00").split(":").map(Number);
  const host = new URL(req.url).host;

  const now = new Date();
  const stamp = now.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//home-workout//EN", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Workouts", "REFRESH-INTERVAL;VALUE=DURATION:PT6H", "X-PUBLISHED-TTL:PT6H"];

  schedule.forEach((id, day) => {
    const w = WORKOUTS.find((x) => x.id === id);
    if (!w) return;
    const minutes = estimate(buildSteps(w, st.level ?? "beginner", st.hasDumbbells ?? true, st.rest ?? undefined, st.swaps)).minutes;
    // first occurrence on/after today, floating local time (no timezone → "4 AM wherever you are")
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    d.setDate(d.getDate() + ((day - d.getDay() + 7) % 7));
    const start = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(hh)}${pad(mm)}00`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${userId}-${DAY[day]}@home-workout`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${start}`,
      `DURATION:PT${minutes}M`,
      `RRULE:FREQ=WEEKLY;BYDAY=${DAY[day]}`,
      `SUMMARY:${esc(`🏋️ ${w.title}`)}`,
      `DESCRIPTION:${esc(`${w.focus} · ~${minutes} min`)}`,
      `URL:https://${host}/workout/${w.id}/play`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${esc(`Time for ${w.title}`)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT",
    );
  });
  lines.push("END:VCALENDAR");

  return new Response(lines.join("\r\n") + "\r\n", {
    headers: { "content-type": "text/calendar; charset=utf-8", "cache-control": "no-store", "content-disposition": 'inline; filename="workouts.ics"' },
  });
}
