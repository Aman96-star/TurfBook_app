import User from '../auth/user.model.js';
import Turf from '../turf/turf.model.js';
import Booking from '../booking/booking.model.js';
import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';

// GET /api/admin/summary
export const getSummary = asyncHandler(async (req, res) => {
  const [users, turfs, [agg]] = await Promise.all([
    User.countDocuments(),
    Turf.countDocuments(),
    Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, bookings: { $sum: 1 }, revenue: { $sum: '$amount' } } },
    ]),
  ]);
  res.json({ success: true, summary: { users, turfs, bookings: agg?.bookings || 0, revenue: agg?.revenue || 0 } });
});

// GET /api/admin/users
export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, users });
});

// PATCH /api/admin/users/:id/status  { isActive: boolean }
export const setUserStatus = asyncHandler(async (req, res) => {
  if (typeof req.body.isActive !== 'boolean') throw new ApiError(400, 'isActive (boolean) is required');
  if (req.params.id === String(req.user._id)) throw new ApiError(400, 'You cannot change your own status');
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true }).select('-password');
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ success: true, user });
});

// GET /api/admin/turfs
export const getAllTurfs = asyncHandler(async (req, res) => {
  const turfs = await Turf.find().populate('owner', 'name email').sort({ createdAt: -1 });
  res.json({ success: true, count: turfs.length, turfs });
});

// PATCH /api/admin/turfs/:id/status  { status: 'approved' | 'blocked' }
export const setTurfStatus = asyncHandler(async (req, res) => {
  if (!['approved', 'blocked'].includes(req.body.status)) throw new ApiError(400, "status must be 'approved' or 'blocked'");
  const turf = await Turf.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!turf) throw new ApiError(404, 'Turf not found');
  res.json({ success: true, turf });
});
