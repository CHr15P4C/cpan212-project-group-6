import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { SESSION_COOKIE_NAME } from '../session.js';
import { HttpError } from '../utils/HttpError.js';
import { startUserSession, endUserSession } from '../utils/session.js';

// How slow bcrypt is. 12 takes about a quarter of a second per hash: nobody notices at login,
// but guessing millions of passwords from a stolen database takes years.
const BCRYPT_COST = 12;

// MongoDB's error code when a save breaks a unique index (the email).
const DUPLICATE_KEY = 11000;

// One message for both "no such email" and "wrong password", so nobody can use the
// login form to find out who has an account.
const BAD_LOGIN = 'Email or password is incorrect';

// POST /api/auth/register  { name, email, password }  -> 201 + the user, and logged in
export async function register(req, res) {
  const body = req.body ?? {};
  const password = body.password;

  // Check name and email with the schema now (not passwordHash: we don't have it yet),
  // so the form can show every problem at once, in our usual details shape.
  const user = new User({ name: body.name, email: body.email });
  const details = [];
  const invalid = user.validateSync(['name', 'email']);
  if (invalid) {
    for (const [field, problem] of Object.entries(invalid.errors)) {
      details.push({ field, message: problem.message });
    }
  }

  // The schema never sees the password, only its hash, so its rules are checked here.
  if (typeof password !== 'string' || password.length < 8) {
    details.push({ field: 'password', message: 'password must be at least 8 characters' });
  } else if (bcrypt.truncates(password)) {
    // bcrypt only reads the first 72 BYTES. truncates() counts bytes, not letters (an emoji is 4 bytes).
    details.push({ field: 'password', message: 'password must be 72 bytes or fewer' });
  }

  if (details.length) {
    throw new HttpError(400, 'Validation failed', details);
  }

  // The hash has a random salt inside it: the same password gives a different hash every time.
  user.passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  try {
    await user.save();
  } catch (err) {
    if (err.code === DUPLICATE_KEY) {
      throw new HttpError(409, 'An account with this email already exists', [
        { field: 'email', message: 'email is already registered' },
      ]);
    }
    throw err;
  }

  // Registering logs you in too (and regenerates the session id).
  await startUserSession(req, user);
  res.status(201).json(user);
}

// POST /api/auth/login  { email, password }  -> 200 + the user, or 401
export async function login(req, res) {
  const email = req.body?.email;
  const password = req.body?.password;

  // Someone could send {"email": {"$ne": null}} instead of text, or nothing at all.
  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    password.length < 8 ||
    bcrypt.truncates(password)
  ) {
    throw new HttpError(401, BAD_LOGIN);
  }

const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user) {
    throw new HttpError(401, BAD_LOGIN);
  }

  // compare() hashes what was typed with the salt stored inside passwordHash, and compares the hashes.
  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw new HttpError(401, BAD_LOGIN);
  }

  await startUserSession(req, user);
  res.status(200).json(user);
}

// POST /api/auth/logout  -> 204
export async function logout(req, res) {
  await endUserSession(req);
  // Tell the browser to delete the cookie too.
  res.clearCookie(SESSION_COOKIE_NAME);
  res.status(204).end();
}

// GET /api/auth/me  -> 200 + the user. requireAuth already answered 401 if nobody is logged in.
export function me(req, res) {
  res.status(200).json(req.user);
}
