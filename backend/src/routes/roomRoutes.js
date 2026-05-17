import express from 'express';
import { 
  getAllRooms, 
  createRoom, 
  getAvailableRooms, 
  updateRoom, 
  deleteRoom 
} from '../controllers/roomController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getAllRooms);
router.post('/', protect, createRoom);
router.get('/available', protect, getAvailableRooms);
router.put('/:id', protect, updateRoom);      // Update room
router.delete('/:id', protect, deleteRoom);   // Delete room

export default router;