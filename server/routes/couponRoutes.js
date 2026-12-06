import { Router } from 'express';
import {
  validateCoupon,
  listCoupons,
  createCoupon,
  deleteCoupon,
} from '../controllers/couponController.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/validate', validateCoupon);
router.get('/', protect, requireAdmin, listCoupons);
router.post('/', protect, requireAdmin, createCoupon);
router.delete('/:id', protect, requireAdmin, deleteCoupon);

export default router;
