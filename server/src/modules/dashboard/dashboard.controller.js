import Turf from '../turf/turf.model.js';
import Booking from '../booking/booking.model.js';
import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { todayIST } from '../../utils/date.js';

const ownTurfIds = async (userId) => (await Turf.find({ owner: userId }).select('_id')).map((t) => t._id);

// GET /api/dashboard/owner/summary
export const getOwnerSummary = asyncHandler(async (req, res) => {
  const ids = await ownTurfIds(req.user._id);
  const [agg] = await Booking.aggregate([
    { $match: { turf: { $in: ids }, status: 'confirmed' } },
    { $group: { _id: null, bookings: { $sum: 1 }, revenue: { $sum: '$amount' } } },
  ]);
  const upcoming = await Booking.countDocuments({ turf: { $in: ids }, status: 'confirmed', date: { $gte: todayIST() } });
  res.json({
    success: true,
    summary: { turfs: ids.length, bookings: agg?.bookings || 0, revenue: agg?.revenue || 0, upcoming },
  });
});

// GET /api/dashboard/owner/bookings
export const getOwnerBookings = asyncHandler(async (req, res) => {
  const ids = await ownTurfIds(req.user._id);
  const bookings = await Booking.find({ turf: { $in: ids } })
    .populate('turf', 'name')
    .populate('user', 'name phone email')
    .sort({ date: -1, slot: -1 })
    .limit(200);
  res.json({ success: true, count: bookings.length, bookings });
});

// GET /api/turfs/:id/stats  – per-turf statistics (turf owner / admin)
export const getTurfStats = asyncHandler(async (req, res) => {
  const turf = await Turf.findById(req.params.id).select('name owner');
  if (!turf) throw new ApiError(404, 'Turf not found');
  if (req.user.role !== 'admin' && !turf.owner.equals(req.user._id)) throw new ApiError(403, 'Not your turf');

  const byStatus = await Booking.aggregate([
    { $match: { turf: turf._id } },
    { $group: { _id: '$status', count: { $sum: 1 }, revenue: { $sum: '$amount' } } },
  ]);
  const bySlot = await Booking.aggregate([
    { $match: { turf: turf._id, status: 'confirmed' } },
    { $group: { _id: '$slot', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  const get = (s) => byStatus.find((r) => r._id === s) || { count: 0, revenue: 0 };
  res.json({
    success: true,
    turf: { id: turf._id, name: turf.name },
    totals: {
      confirmed: get('confirmed').count,
      pending: get('pending').count,
      cancelled: get('cancelled').count,
      revenue: get('confirmed').revenue,
    },
    bySlot: bySlot.map((r) => ({ slot: r._id, count: r.count })),
  });
});
