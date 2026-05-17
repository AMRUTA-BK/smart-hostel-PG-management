import express from 'express';
import { createNotice, getNotices, deleteNotice } from '../controllers/noticeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getNotices);
router.post('/', protect, authorize('admin', 'warden'), createNotice);
router.delete('/:id', protect, authorize('admin', 'warden'), deleteNotice);

export default router;