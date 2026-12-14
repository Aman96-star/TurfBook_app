import { Router } from 'express';
import { createOrder, verifyPayment, markFailed } from './payment.controller.js';
import { protect, authorize } from '../../middleware/auth.js';

const router = Router();
router.use(protect, authorize('customer'));

router.post('/order', createOrder);
router.post('/verify', verifyPayment);
router.post('/fail', markFailed);

export default router;
