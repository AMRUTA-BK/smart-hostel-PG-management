import express from 'express';
import {
  makePayment,
  getMyPayments,
  getAllPayments,
  vacateRoom
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Tenant routes
router.post('/pay', protect, makePayment);
router.get('/my-payments', protect, getMyPayments);
router.post('/vacate', protect, vacateRoom);

// Admin routes
router.get('/', protect, authorize('admin', 'warden'), getAllPayments);

export default router;