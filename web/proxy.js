import { NextResponse } from 'next/server';

// Same name as SESSION_COOKIE_NAME in api/src/session.js.
const SESSION_COOKIE_NAME = 'mealplanner.sid';

// Runs on the Next.js server before these pages are shown (Next 16 calls this proxy.js; it used to be middleware.js).
// It only checks that a session cookie EXISTS. It can't tell if the session is valid: only the API can.
// So this just saves a logged-out visitor from filling in a form that will fail. requireAuth is the real lock.
export function proxy(request) {
  if (request.cookies.has(SESSION_COOKIE_NAME)) {
    return NextResponse.next();
  }
  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('next', request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

// Recipes and meal plans are private, so every page under /recipes and /mealplans needs a
// signed-in user (:path* also matches /recipes itself). The home page and /categories stay public.
export const config = {
  matcher: ['/recipes/:path*', '/mealplans/:path*'],
};
