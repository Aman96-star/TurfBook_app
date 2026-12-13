import User from './user.model.js';
import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';
import generateToken from '../../utils/generateToken.js';

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role });

const sendToken = (res, status, user) =>
  res.status(status).json({ success: true, token: generateToken(user._id), user: publicUser(user) });

// POST /api/auth/register  (customer or owner; admins are seeded)
export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role } = req.body;
  if (await User.findOne({ email: email.toLowerCase() })) {
    throw new ApiError(409, 'Email already registered');
  }
  const user = await User.create({ name, email, phone, password, role: role === 'owner' ? 'owner' : 'customer' });
  sendToken(res, 201, user);
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(req.body.password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) throw new ApiError(403, 'Your account has been disabled');
  sendToken(res, 200, user);
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});
