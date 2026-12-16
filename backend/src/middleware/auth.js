import { ForbiddenError, UnauthorizedError } from '../errors/AppError.js';
import { User } from '../models/User.js';
import { verifyToken } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/** Requires a valid `Authorization: Bearer <jwt>` header and attaches `req.user`. */
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new UnauthorizedError();

  const payload = verifyToken(token);
  const user = await User.findById(payload.sub);
  if (!user) throw new UnauthorizedError('This account no longer exists');
  req.user = user;
  next();
});

export const requireAdmin = (req, res, next) =>
  req.user?.role === 'admin' ? next() : next(new ForbiddenError('Administrator access required'));
