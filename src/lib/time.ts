/**
 * All calendar logic runs on WIB (Asia/Jakarta, UTC+7, no daylight saving),
 * whatever timezone the phone or the server is set to.
 * A "WIB view" of an instant is that instant shifted by +7h and read with the UTC getters.
 */
export const TZ = "Asia/Jakarta";
const OFFSET = 7 * 3600e3;
const view = (d: Date) => new Date(d.getTime() + OFFSET);

/** 0 = Sunday … 6 = Saturday, in WIB */
export const wibDay = (d = new Date()) => view(d).getUTCDay();
export const wibHours = (d = new Date()) => view(d).getUTCHours();
/** day of the month, in WIB */
export const wibDate = (d = new Date()) => view(d).getUTCDate();
/** "YYYY-MM-DD" in WIB */
export const dayKey = (d: Date) => view(d).toISOString().slice(0, 10);
/** same time n days later (WIB has no DST, so a day is always 24h) */
export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 864e5);

/** Monday 00:00 WIB of the week containing d */
export function startOfWeek(d = new Date()) {
  const v = view(d);
  v.setUTCHours(0, 0, 0, 0);
  v.setUTCDate(v.getUTCDate() - ((v.getUTCDay() + 6) % 7));
  return new Date(v.getTime() - OFFSET);
}

/** e.g. "Sunday, December 13" in WIB */
export const formatDate = (d: Date, opts: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-US", { ...opts, timeZone: TZ });
