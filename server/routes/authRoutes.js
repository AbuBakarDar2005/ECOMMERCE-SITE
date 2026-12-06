import { Router } from 'express';
import {
  register,
  login,
  getMe,
  updateProfile,
  addPrescription,
  deletePrescription,
  addAddress,
  deleteAddress,
  toggleWishlist,
  toggleHomeTryOn,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

router.post('/prescriptions', protect, addPrescription);
router.delete('/prescriptions/:rxId', protect, deletePrescription);

router.post('/addresses', protect, addAddress);
router.delete('/addresses/:addressId', protect, deleteAddress);

router.post('/wishlist/:productId', protect, toggleWishlist);
router.post('/home-try-on/:productId', protect, toggleHomeTryOn);

export default router;
