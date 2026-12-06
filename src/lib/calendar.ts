import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET is not set (see .env.example)");
  return s;
};
const sign = (userId: string) => createHmac("sha256", secret()).update(`cal:${userId}`).digest("base64url").slice(0, 32);

/** private, unguessable calendar token for a user */
export const calendarToken = (userId: string) => `${userId}.${sign(userId)}`;

export function userFromToken(token: string): string | null {
  const [id, mac] = token.replace(/\.ics$/, "").split(".");
  if (!id || !mac) return null;
  const want = Buffer.from(sign(id));
  const got = Buffer.from(mac);
  return want.length === got.length && timingSafeEqual(want, got) ? id : null;
}
