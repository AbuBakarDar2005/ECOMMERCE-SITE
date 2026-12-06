import { Router } from 'express';
import { getProductReviews, createReview } from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/:productId', getProductReviews);
router.post('/:productId', protect, createReview);

export default router;
