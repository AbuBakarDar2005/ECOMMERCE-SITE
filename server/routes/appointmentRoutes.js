import { Router } from 'express';
import {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  getAllAppointments,
  updateAppointmentStatus,
} from '../controllers/appointmentController.js';
import { protect, optionalAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/', optionalAuth, createAppointment);
router.get('/my', protect, getMyAppointments);
router.put('/:id/cancel', protect, cancelAppointment);
router.get('/', protect, requireAdmin, getAllAppointments);
router.put('/:id/status', protect, requireAdmin, updateAppointmentStatus);

export default router;
