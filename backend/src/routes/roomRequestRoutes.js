import express from 'express';
import { requestRoom, getMyRequests,
  getAllRequests, approveRequest, rejectRequest
} from '../controllers/roomRequestController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// ✅ Static routes FIRST (before /:id)
router.get('/my-requests', protect, getMyRequests);
router.post('/', protect, requestRoom);

// Admin routes
router.get('/', protect, authorize('admin', 'warden'), getAllRequests);
router.put('/:id/approve', protect, authorize('admin', 'warden'), approveRequest);
router.put('/:id/reject', protect, authorize('admin', 'warden'), rejectRequest);

export default router;