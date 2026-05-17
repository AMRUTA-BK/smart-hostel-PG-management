import mongoose from 'mongoose';

const roomRequestSchema = new mongoose.Schema({
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'vacated'],  // added vacated
    default: 'pending'
  },
  requestDate: {
    type: Date,
    default: Date.now
  },
  notes: String
}, { timestamps: true });

const RoomRequest = mongoose.model('RoomRequest', roomRequestSchema);
export default RoomRequest;