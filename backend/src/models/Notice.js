import mongoose from 'mongoose';

const noticeSchema = new mongoose.Schema({
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['normal', 'important', 'urgent'],
    default: 'normal'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

const Notice = mongoose.model('Notice', noticeSchema);
export default Notice;