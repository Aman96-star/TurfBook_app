import { Router } from 'express';
import { getSummary, getUsers, setUserStatus, getAllTurfs, setTurfStatus } from './admin.controller.js';
import { protect, authorize } from '../../middleware/auth.js';

const router = Router();
router.use(protect, authorize('admin'));

router.get('/summary', getSummary);
router.get('/users', getUsers);
router.patch('/users/:id/status', setUserStatus);
router.get('/turfs', getAllTurfs);
router.patch('/turfs/:id/status', setTurfStatus);

export default router;
