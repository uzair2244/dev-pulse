import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/*
 * Session refresh plus the sign in gate. Dev Pulse is a signed in
 * product: every page needs an account, so a visitor without a
 * session is sent to the login page, and the data APIs answer
 * 401 instead of leaking the briefing. The only public paths are
 * the login page and the auth callback that completes sign in.
 * A signed in user who opens the login page goes home instead.
 */
const PUBLIC_PATHS = ["/login", "/auth/callback"];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return response;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Refresh the session if it has expired. Do not run other logic
  // between creating the client and this call.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_PATHS.some(
    (publicPath) => path === publicPath || path.startsWith(`${publicPath}/`)
  );

  function withSessionCookies(target: NextResponse) {
    response.cookies.getAll().forEach((cookie) => {
      target.cookies.set(cookie);
    });
    return target;
  }

  if (!user && !isPublic) {
    if (path.startsWith("/api/")) {
      return withSessionCookies(
        NextResponse.json(
          { error: "Sign in to read your briefing." },
          { status: 401 }
        )
      );
    }
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    /* Remember where the visitor was going, so sign in returns
       them there instead of dropping them on a default page. */
    if (path !== "/") {
      loginUrl.searchParams.set(
        "next",
        `${path}${request.nextUrl.search}`
      );
    }
    return withSessionCookies(NextResponse.redirect(loginUrl));
  }

  if (user && path === "/login") {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";
    return withSessionCookies(NextResponse.redirect(homeUrl));
  }

  return response;
}
