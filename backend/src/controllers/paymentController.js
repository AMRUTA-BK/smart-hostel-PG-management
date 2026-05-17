import Payment from '../models/Payment.js';
import User from '../models/User.js';
import Room from '../models/Room.js';
import RoomRequest from '../models/RoomRequest.js';

// Tenant: Simulate payment (no Razorpay needed)
export const makePayment = async (req, res) => {
  try {
    const tenant = await User.findById(req.user.id).populate('roomId');
    if (!tenant?.roomId) {
      return res.status(400).json({ message: 'You are not assigned to any room' });
    }

    const room = tenant.roomId;
    const now = new Date();
    const month = now.toLocaleString('en-IN', { month: 'long', year: 'numeric' });

    // Check if already paid this month
    const alreadyPaid = await Payment.findOne({
      tenantId: req.user.id,
      month,
      status: 'paid'
    });
    if (alreadyPaid) {
      return res.status(400).json({ message: `Rent for ${month} is already paid` });
    }

    const payment = await Payment.create({
      tenantId: req.user.id,
      roomId: room._id,
      amount: room.rentPerMonth,
      month,
      status: 'paid',
      paymentMethod: 'simulated',
      transactionId: 'TXN' + Date.now()
    });

    res.status(201).json({ message: 'Payment successful!', payment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Tenant: Get my payment history
export const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ tenantId: req.user.id })
      .populate('roomId', 'roomNo rentPerMonth')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Get all payments
export const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('tenantId', 'name email phone')
      .populate('roomId', 'roomNo rentPerMonth')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Tenant: Vacate room
export const vacateRoom = async (req, res) => {
  try {
    const tenant = await User.findById(req.user.id);
    if (!tenant?.roomId) {
      return res.status(400).json({ message: 'You are not assigned to any room' });
    }

    const room = await Room.findById(tenant.roomId);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    // Remove tenant from room
    room.tenantIds = room.tenantIds.filter(id => id.toString() !== req.user.id);
    room.currentOccupants = Math.max(0, room.currentOccupants - 1);
    if (room.currentOccupants < room.capacity) room.status = 'available';
    await room.save();

    // Remove roomId from user
    await User.findByIdAndUpdate(req.user.id, { $unset: { roomId: 1 } });

    // Mark all approved room requests as vacated
    await RoomRequest.updateMany(
      { tenantId: req.user.id, status: 'approved' },
      { status: 'vacated' }
    );

    res.json({ message: 'Room vacated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};