import Booking from './booking.model.js';
import Turf from '../turf/turf.model.js';
import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { todayIST, currentHourIST, isValidDate } from '../../utils/date.js';

const HOLD_MINUTES = 10;

// Unpaid (pending) bookings release their slot after HOLD_MINUTES
const releaseExpiredPending = () =>
  Booking.updateMany(
    { status: 'pending', active: true, createdAt: { $lt: new Date(Date.now() - HOLD_MINUTES * 60 * 1000) } },
    { status: 'cancelled', active: false }
  );

const slotLabel = (h) => `${String(h).padStart(2, '0')}:00 - ${String(h + 1).padStart(2, '0')}:00`;

const getBookableTurf = async (turfId) => {
  const turf = await Turf.findById(turfId);
  if (!turf || turf.status !== 'approved') throw new ApiError(404, 'Turf not found');
  return turf;
};

const isPast = (date, slot) => {
  const today = todayIST();
  return date < today || (date === today && slot <= currentHourIST());
};

// GET /api/bookings/availability?turfId=&date=YYYY-MM-DD  (public)
export const getAvailability = asyncHandler(async (req, res) => {
  const { turfId, date } = req.query;
  if (!turfId || !isValidDate(date)) throw new ApiError(400, 'turfId and date (YYYY-MM-DD) are required');

  await releaseExpiredPending();
  const turf = await getBookableTurf(turfId);
  const booked = await Booking.find({ turf: turf._id, date, active: true }).select('slot');
  const taken = new Set(booked.map((b) => b.slot));

  const slots = [];
  for (let h = turf.openHour; h < turf.closeHour; h++) {
    slots.push({ slot: h, label: slotLabel(h), price: turf.pricePerHour, available: !isPast(date, h) && !taken.has(h) });
  }
  res.json({ success: true, date, slots });
});

// POST /api/bookings  (customer)
export const createBooking = asyncHandler(async (req, res) => {
  const { turfId, date } = req.body;
  const slot = Number(req.body.slot);
  if (!turfId || !isValidDate(date) || !Number.isInteger(slot)) {
    throw new ApiError(400, 'turfId, date (YYYY-MM-DD) and slot are required');
  }

  await releaseExpiredPending();
  const turf = await getBookableTurf(turfId);
  if (slot < turf.openHour || slot >= turf.closeHour) throw new ApiError(400, 'Slot is outside turf timings');
  if (isPast(date, slot)) throw new ApiError(400, 'You cannot book a slot in the past');
  if (await Booking.exists({ turf: turf._id, date, slot, active: true })) {
    throw new ApiError(409, 'This slot is already booked');
  }

  try {
    const booking = await Booking.create({ turf: turf._id, user: req.user._id, date, slot, amount: turf.pricePerHour, status: 'pending' });
    res.status(201).json({ success: true, booking });
  } catch (err) {
    // Two users clicked at the same time: the unique index rejects the second one
    if (err.code === 11000) throw new ApiError(409, 'This slot was just booked by someone else');
    throw err;
  }
});

// GET /api/bookings/mine  (customer)
export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('turf', 'name area address images')
    .sort({ date: -1, slot: -1 });
  res.json({ success: true, count: bookings.length, bookings });
});

// GET /api/bookings/:id  (booking owner / admin)
export const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('turf', 'name area address images pricePerHour');
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (req.user.role !== 'admin' && !booking.user.equals(req.user._id)) throw new ApiError(403, 'Not your booking');
  res.json({ success: true, booking });
});

// PATCH /api/bookings/:id/cancel  (booking owner)
export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (!booking.user.equals(req.user._id)) throw new ApiError(403, 'Not your booking');
  if (!booking.active) throw new ApiError(400, 'Booking is already cancelled');
  if (isPast(booking.date, booking.slot)) throw new ApiError(400, 'Past bookings cannot be cancelled');

  booking.status = 'cancelled';
  booking.active = false; // frees the slot for others
  await booking.save();
  res.json({ success: true, booking });
});
