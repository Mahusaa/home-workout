import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { calendarToken } from "@/lib/calendar";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({ user, calendar: `/api/calendar/${calendarToken(user.id)}.ics` });
}
