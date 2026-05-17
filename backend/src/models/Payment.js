import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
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
  amount: {
    type: Number,
    required: true
  },
  month: {
    type: String,   // e.g. "April 2026"
    required: true
  },
  status: {
    type: String,
    enum: ['paid', 'pending'],
    default: 'paid'
  },
  paymentMethod: {
    type: String,
    default: 'simulated'
  },
  transactionId: {
    type: String,
    default: () => 'TXN' + Date.now()
  }
}, { timestamps: true });

const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;