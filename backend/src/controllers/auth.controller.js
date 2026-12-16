import { asyncHandler } from '../utils/asyncHandler.js';
import * as authService from '../services/auth.service.js';
import { loginSchema, registerSchema } from '../validators/auth.validator.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(registerSchema.parse(req.body));
  res.status(201).json(result);
});

export const login = asyncHandler(async (req, res) => {
  res.json(await authService.login(loginSchema.parse(req.body)));
});

export const me = (req, res) => res.json({ user: req.user.toPublic() });
