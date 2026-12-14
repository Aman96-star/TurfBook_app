import { Router } from 'express';
import { createTurf, getTurfs, getMyTurfs, getTurfById, updateTurf, deleteTurf } from './turf.controller.js';
import { getTurfStats } from '../dashboard/dashboard.controller.js';
import { protect, authorize } from '../../middleware/auth.js';

const router = Router();

router.get('/', getTurfs);
// NOTE: static routes like /mine must be declared before /:id
router.get('/mine', protect, authorize('owner'), getMyTurfs);
router.post('/', protect, authorize('owner'), createTurf);
router.get('/:id/stats', protect, authorize('owner', 'admin'), getTurfStats); // before /:id to avoid param conflict
router.get('/:id', getTurfById);
router.put('/:id', protect, authorize('owner', 'admin'), updateTurf);
router.delete('/:id', protect, authorize('owner', 'admin'), deleteTurf);

export default router;
