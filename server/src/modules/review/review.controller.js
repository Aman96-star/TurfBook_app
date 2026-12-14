import mongoose from 'mongoose';
import Review from './review.model.js';
import Booking from '../booking/booking.model.js';
import Turf from '../turf/turf.model.js';
import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { todayIST, currentHourIST } from '../../utils/date.js';

// GET /api/reviews/turf/:turfId  (public)
export const getTurfReviews = asyncHandler(async (req, res) => {
  const turfId = new mongoose.Types.ObjectId(req.params.turfId);
  const reviews = await Review.find({ turf: turfId }).populate('user', 'name').sort({ createdAt: -1 });
  const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  res.json({ success: true, count: reviews.length, average: Math.round(average * 10) / 10, reviews });
});

// POST /api/reviews  { turfId, rating, comment }  (customer with a completed booking)
export const createReview = asyncHandler(async (req, res) => {
  const { turfId, rating, comment } = req.body;
  if (!turfId) throw new ApiError(400, 'turfId is required');
  if (!(await Turf.exists({ _id: turfId }))) throw new ApiError(404, 'Turf not found');

  // "Completed" = a confirmed booking whose slot has already started
  const today = todayIST();
  const hour = currentHourIST();
  const completed = await Booking.exists({
    turf: turfId,
    user: req.user._id,
    status: 'confirmed',
    $or: [{ date: { $lt: today } }, { date: today, slot: { $lte: hour } }],
  });
  if (!completed) throw new ApiError(403, 'You can review a turf only after playing there');

  try {
    const review = await Review.create({ turf: turfId, user: req.user._id, rating: Number(rating), comment });
    res.status(201).json({ success: true, review });
  } catch (err) {
    if (err.code === 11000) throw new ApiError(409, 'You have already reviewed this turf');
    throw err;
  }
});
