import { Router } from 'express';
import { getTurfReviews, createReview } from './review.controller.js';
import { protect, authorize } from '../../middleware/auth.js';

const router = Router();

router.get('/turf/:turfId', getTurfReviews);
router.post('/', protect, authorize('customer'), createReview);

export default router;
