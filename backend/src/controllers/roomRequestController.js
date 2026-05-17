import RoomRequest from '../models/RoomRequest.js';
import Room from '../models/Room.js';
import User from '../models/User.js';

// 1. Get all requests (Admin/Warden Dashboard)
export const getAllRequests = async (req, res) => {
  try {
    const requests = await RoomRequest.find()
      .populate('tenantId', 'name email phone college')
      .populate('roomId', 'roomNo type floor rentPerMonth')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Approve Request (Admin/Warden)
export const approveRequest = async (req, res) => {
  try {
    const request = await RoomRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    // ✅ FIX 1: Prevent re-approving an already processed request
    if (request.status !== 'pending') {
      return res.status(400).json({ message: `Request has already been ${request.status}` });
    }

    const room = await Room.findById(request.roomId);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    // Safety: Check capacity
    if (room.currentOccupants >= room.capacity) {
      return res.status(400).json({ message: 'Room is already full' });
    }

    // ✅ FIX 2: Prevent approving if tenant already has a room assigned
    const tenant = await User.findById(request.tenantId);
    if (tenant?.roomId) {
      return res.status(400).json({ message: 'Tenant is already assigned to a room' });
    }

    // Update Room
    room.currentOccupants += 1;
    if (room.currentOccupants >= room.capacity) room.status = 'occupied';
    if (!room.tenantIds.includes(request.tenantId)) {
      room.tenantIds.push(request.tenantId);
    }
    await room.save();

    // Link User to Room
    await User.findByIdAndUpdate(request.tenantId, { roomId: request.roomId });

    // Update Request
    request.status = 'approved';
    await request.save();

    res.json({ message: 'Approved successfully', request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Reject Request (Admin/Warden)
export const rejectRequest = async (req, res) => {
  try {
    const request = await RoomRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    // ✅ FIX: Prevent re-rejecting an already processed request
    if (request.status !== 'pending') {
      return res.status(400).json({ message: `Request has already been ${request.status}` });
    }

    request.status = 'rejected';
    await request.save();

    res.json({ message: 'Rejected successfully', request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4. Submit New Request (Tenant)
export const requestRoom = async (req, res) => {
  try {
    const { roomId, notes } = req.body;

    if (!roomId) {
      return res.status(400).json({ message: 'roomId is required' });
    }

    const roomExists = await Room.findById(roomId);
    if (!roomExists) {
      return res.status(404).json({ message: 'Selected room does not exist' });
    }

    if (roomExists.status !== 'available') {
      return res.status(400).json({ message: 'This room is not available' });
    }

    // ✅ FIX 1: Prevent if tenant already has a room assigned
    const tenant = await User.findById(req.user.id);
    if (tenant?.roomId) {
      return res.status(400).json({ message: 'You are already assigned to a room' });
    }

    // ✅ FIX 2: Prevent any active (pending or approved) request for ANY room
    const existing = await RoomRequest.findOne({
      tenantId: req.user.id,
      status: { $in: ['pending', 'approved'] }
    });
    if (existing) {
      return res.status(400).json({ message: 'You already have an active room request' });
    }

    const request = await RoomRequest.create({
      tenantId: req.user.id, roomId, notes
    });
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 5. Get My Requests (Tenant)
export const getMyRequests = async (req, res) => {
  try {
    const requests = await RoomRequest.find({ tenantId: req.user.id })
      .populate('roomId')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};