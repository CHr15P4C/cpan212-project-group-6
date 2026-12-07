import { User } from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';

export async function requireAuth(req, res, next) {
  const userId = req.session.userId;
  if (!userId) {
    throw new HttpError(401, 'Log in to do this');
  }
  const user = await User.findById(userId);
  if (!user) {
    throw new HttpError(401, 'Log in to do this');
  }
  req.user = user;
  next();
}

export function checkOwner(doc, user, label) {
  if (!doc.owner || !doc.owner.equals(user._id)) {
    throw new HttpError(403, `Only the owner of this ${label} can do this`);
  }
}