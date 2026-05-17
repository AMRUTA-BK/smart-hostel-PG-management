import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  roomNo: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['single', 'double', 'triple'],
    required: true
  },
  capacity: {
    type: Number,
    required: true
  },
  currentOccupants: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'maintenance'],
    default: 'available'
  },
  rentPerMonth: {
    type: Number,
    required: true
  },
  floor: {
    type: String,
    required: true
  },
  description: String,
  tenantIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, { timestamps: true });

const Room = mongoose.model('Room', roomSchema);
export default Room;