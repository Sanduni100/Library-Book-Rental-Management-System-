import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ConflictError, UnauthorizedError } from '../errors/AppError.js';

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export async function register({ name, email, password }) {
  if (await User.exists({ email })) throw new ConflictError('An account with this email already exists');
  const user = await User.create({ name, email, password }); // hashed by the model hook
  return { token: signToken(user), user: user.toPublic() };
}

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new UnauthorizedError('Invalid email or password');
  }
  return { token: signToken(user), user: user.toPublic() };
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, env.jwtSecret);
  } catch {
    throw new UnauthorizedError('Your session is invalid or has expired. Please log in again.');
  }
}
