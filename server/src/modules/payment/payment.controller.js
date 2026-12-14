import crypto from 'crypto';
import Razorpay from 'razorpay';
import Payment from './payment.model.js';
import Booking from '../booking/booking.model.js';
import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';

const keysConfigured = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
// Mock mode lets you demo the flow without gateway keys. It is disabled in production.
const mockAllowed = () => !keysConfigured() && process.env.NODE_ENV !== 'production';

const getOwnPendingBooking = async (bookingId, user) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (!booking.user.equals(user._id)) throw new ApiError(403, 'Not your booking');
  if (booking.status !== 'pending' || !booking.active) {
    throw new ApiError(409, 'This booking is no longer awaiting payment (it may have expired)');
  }
  return booking;
};

// POST /api/payments/order  { bookingId }
export const createOrder = asyncHandler(async (req, res) => {
  const booking = await getOwnPendingBooking(req.body.bookingId, req.user);

  let orderId;
  const mock = mockAllowed();
  if (mock) {
    orderId = `mock_order_${booking._id}_${Date.now()}`;
  } else if (keysConfigured()) {
    const gateway = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
    const order = await gateway.orders.create({
      amount: Math.round(booking.amount * 100), // paise
      currency: 'INR',
      receipt: String(booking._id),
    });
    orderId = order.id;
  } else {
    throw new ApiError(500, 'Payment gateway is not configured');
  }

  await Payment.create({ booking: booking._id, user: req.user._id, amount: booking.amount, orderId });
  res.status(201).json({
    success: true,
    orderId,
    amount: booking.amount,
    currency: 'INR',
    keyId: process.env.RAZORPAY_KEY_ID || null,
    mock,
  });
});

// POST /api/payments/verify  { bookingId, orderId, paymentId, signature }
export const verifyPayment = asyncHandler(async (req, res) => {
  const { bookingId, orderId, paymentId, signature } = req.body;
  if (typeof orderId !== 'string') throw new ApiError(400, 'orderId is required');

  const payment = await Payment.findOne({ orderId, booking: bookingId, user: req.user._id });
  if (!payment) throw new ApiError(404, 'Payment order not found');
  const booking = await getOwnPendingBooking(bookingId, req.user);

  let valid = false;
  if (orderId.startsWith('mock_order_')) {
    valid = mockAllowed();
  } else if (typeof signature === 'string' && typeof paymentId === 'string') {
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');
    valid = expected.length === signature.length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  }

  if (!valid) {
    payment.status = 'failed';
    await payment.save();
    throw new ApiError(400, 'Payment verification failed');
  }

  payment.status = 'paid';
  payment.paymentId = paymentId || `mock_pay_${Date.now()}`;
  payment.signature = signature;
  await payment.save();

  booking.status = 'confirmed';
  await booking.save();
  res.json({ success: true, booking, payment });
});

// POST /api/payments/fail  { bookingId, orderId }  – user closed the checkout window
export const markFailed = asyncHandler(async (req, res) => {
  await Payment.updateOne(
    { orderId: req.body.orderId, booking: req.body.bookingId, user: req.user._id, status: 'created' },
    { status: 'failed' }
  );
  res.json({ success: true });
});
