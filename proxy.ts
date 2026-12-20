import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@backend/supabase/middleware";

const PUBLIC_PATHS = new Set<string>(["/login"]);

function withSessionCookies(
  source: NextResponse,
  target: NextResponse,
): NextResponse {
  source.cookies.getAll().forEach((cookie) => {
    target.cookies.set(cookie);
  });
  return target;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { supabaseResponse, user } = await updateSession(request);

  const isPublicPath = PUBLIC_PATHS.has(pathname);

  // Redirect unauthenticated users away from protected app routes.
  if (!user && !isPublicPath) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return withSessionCookies(supabaseResponse, NextResponse.redirect(loginUrl));
  }

  // Redirect signed-in users away from the login page to Home.
  if (user && isPublicPath) {
    const redirectUrl = new URL("/", request.url);
    return withSessionCookies(
      supabaseResponse,
      NextResponse.redirect(redirectUrl),
    );
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp3|wav)$).*)",
  ],
};
