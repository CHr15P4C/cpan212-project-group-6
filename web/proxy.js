import { NextResponse } from 'next/server';

// Same name as SESSION_COOKIE_NAME in api/src/session.js.
const SESSION_COOKIE_NAME = 'mealplanner.sid';

// Verify that the session is still valid before opening protected pages.
export async function proxy(request) {
  if (request.cookies.has(SESSION_COOKIE_NAME)) {
    const apiUrl = process.env.API_URL || 'http://localhost:4000';

    try {
      const response = await fetch(`${apiUrl}/api/auth/me`, {
        headers: {
          cookie: request.headers.get('cookie') || '',
        },
        cache: 'no-store',
      });

      if (response.ok) {
        return NextResponse.next();
      }

      if (response.status !== 401) {
        return new NextResponse('Authentication service unavailable', {
          status: 503,
        });
      }
    } catch {
      return new NextResponse('Authentication service unavailable', {
        status: 503,
      });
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
