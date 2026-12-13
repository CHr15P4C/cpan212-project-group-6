import { NextResponse } from 'next/server';

// Same name as SESSION_COOKIE_NAME in api/src/session.js.
const SESSION_COOKIE_NAME = 'mealplanner.sid';

// How long to wait for the API before letting the page load anyway.
// Render's free plan sleeps after 15 idle minutes and can take up to a minute to wake.
const AUTH_CHECK_TIMEOUT_MS = 5000;

// Runs on the Next.js server before every page in `matcher` below.
// - No session cookie: send the visitor to the login page.
// - Cookie, and the API says the session is valid (200): open the page.
// - Cookie, but the API says it's expired or invalid (401): send the visitor to the login page.
// - The API is asleep, slow or unreachable: open the page anyway. This is not a security hole:
//   the API's requireAuth refuses every request without a valid session, and the pages already
//   redirect to the login page when the API answers 401.
export async function proxy(request) {
  if (request.cookies.has(SESSION_COOKIE_NAME)) {
    const apiUrl = process.env.API_URL || 'http://localhost:4000';

    try {
      const response = await fetch(`${apiUrl}/api/auth/me`, {
        // Pass the browser's cookie on, so the API knows whose session this is.
        headers: {
          cookie: request.headers.get('cookie') || '',
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(AUTH_CHECK_TIMEOUT_MS),
      });

      // 401 means the session is gone (logged out, expired, or the secret changed): go to login.
      // Anything else (200, or a 5xx while Render wakes up): let the page load.
      if (response.status !== 401) {
        return NextResponse.next();
      }
    } catch {
      // Timeout or network error: the API is waking up or unreachable. Let the page load.
      return NextResponse.next();
    }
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