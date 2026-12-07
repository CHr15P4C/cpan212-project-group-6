import MongoStore from 'connect-mongo';
import session from 'express-session';

// The cookie's name. web/proxy.js looks for a cookie with this name, so keep the two the same.
export const SESSION_COOKIE_NAME = 'mealplanner.sid';

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

// Both values are needed before the API can start. This file is imported (through app.js)
// before server.js runs, so the API stops here, before it connects or listens.
const secret = process.env.SESSION_SECRET;
if (!secret) {
  console.error(
    'Error: SESSION_SECRET is not set.\n' +
      'Copy it from .env.example into .env and put a long random value after the =.',
  );
  process.exit(1);
}
const mongoUrl = process.env.MONGODB_URI;
if (!mongoUrl) {
  console.error('Error: MONGODB_URI is not set. Copy .env.example to .env and set it.');
  process.exit(1);
}

// Sessions are saved in the "sessions" collection, not in the server's memory,
// so restarting the API doesn't log everyone out.
const store = MongoStore.create({ mongoUrl: mongoUrl, collectionName: 'sessions' });

const cookieSettings = {
  // JavaScript in the page can't read this cookie, so an injected script can't steal it (XSS).
  httpOnly: true,
  // The browser doesn't send the cookie when another site posts a form to us (CSRF).
  sameSite: 'lax',
  // Only over HTTPS. localhost is plain http, so this is on only when NODE_ENV=production.
  secure: process.env.NODE_ENV === 'production',
  maxAge: SEVEN_DAYS,
};

export const sessionMiddleware = session({
  name: SESSION_COOKIE_NAME,
  // Signs the cookie. A cookie someone changed by hand no longer matches, and is ignored.
  secret: secret,
  store: store,
  // Don't save a session that didn't change.
  resave: false,
  // Don't make a session (or send a cookie) until someone logs in.
  saveUninitialized: false,
  cookie: cookieSettings,
});
