import express from 'express';
import {
  submitComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaintStatus
} from '../controllers/complaintController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Static routes first
router.get('/my-complaints', protect, getMyComplaints);

// All complaints (admin/warden)
router.get('/', protect, authorize('admin', 'warden'), getAllComplaints);

// Submit complaint (tenant)
router.post('/', protect, submitComplaint);

// Update status (admin/warden)
router.put('/:id/status', protect, authorize('admin', 'warden'), updateComplaintStatus);

export default router;