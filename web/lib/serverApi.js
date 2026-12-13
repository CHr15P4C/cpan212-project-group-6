import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

export const API_URL = process.env.API_URL || 'http://localhost:4000';

// For Server Components. They run on the Next.js server, not in the browser, so the browser
// does NOT attach the session cookie to their fetch() by itself. This passes the visitor's
// Cookie header on to the API, so the API knows who is asking.
// A 401 (no session, or it expired) sends the visitor to the login page and back to loginNext afterwards.
export async function apiGet(path, loginNext) {
  const cookie = (await headers()).get('cookie') ?? '';
  const res = await fetch(API_URL + path, { cache: 'no-store', headers: { cookie } });
  if (res.status === 401) {
    redirect('/login?next=' + encodeURIComponent(loginNext));
  }
  return res;
}
