import express from 'express';
import { registerUser, loginUser, getAllTenants } from '../controllers/authController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/tenants', protect, authorize('admin', 'warden'), getAllTenants);

export default router;