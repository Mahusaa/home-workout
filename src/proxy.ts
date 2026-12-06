import { NextResponse, type NextRequest } from "next/server";

const COOKIE = "hw_session";
const PUBLIC = ["/login", "/api/auth", "/api/calendar"]; // calendar links carry their own signed token

/** optimistic gate: no session cookie → login page. Real checks happen in the API routes. */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = req.cookies.has(COOKIE);
  const isPublic = PUBLIC.some((p) => pathname === p || pathname.startsWith(p + "/"));

  if (!hasSession && !isPublic) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  if (hasSession && pathname === "/login") {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // skip static files, PWA assets and Next internals
  matcher: ["/((?!_next/|sw.js|manifest.webmanifest|icon-|apple-icon|favicon).*)"],
};
