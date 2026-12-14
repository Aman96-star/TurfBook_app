import { Router } from 'express';
import { getAvailability, createBooking, getMyBookings, getBooking, cancelBooking } from './booking.controller.js';
import { protect, authorize } from '../../middleware/auth.js';

const router = Router();

// static routes first, then /:id
router.get('/availability', getAvailability);
router.get('/mine', protect, authorize('customer'), getMyBookings);
router.post('/', protect, authorize('customer'), createBooking);
router.get('/:id', protect, getBooking);
router.patch('/:id/cancel', protect, authorize('customer'), cancelBooking);

export default router;
