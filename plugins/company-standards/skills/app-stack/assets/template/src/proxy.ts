import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// First line of defence: send people without a session cookie to sign-in.
// This only checks that a cookie EXISTS. Real checks happen with requireUser()/requireRole()
// in every page, server action and route handler.
// Public paths (no sign-in needed) are listed in config.matcher's exclusions below. Keep it short.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/auth|api/health|sign-in|_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
