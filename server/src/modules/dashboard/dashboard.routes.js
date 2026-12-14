import { Router } from 'express';
import { getOwnerSummary, getOwnerBookings } from './dashboard.controller.js';
import { protect, authorize } from '../../middleware/auth.js';

const router = Router();
router.use(protect, authorize('owner'));

router.get('/owner/summary', getOwnerSummary);
router.get('/owner/bookings', getOwnerBookings);

export default router;
