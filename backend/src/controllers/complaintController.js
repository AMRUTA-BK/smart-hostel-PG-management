import Complaint from '../models/Complaint.js';
import User from '../models/User.js';

// Tenant: Submit complaint
export const submitComplaint = async (req, res) => {
  try {
    const { category, title, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    // Get tenant's current room
    const tenant = await User.findById(req.user.id).populate('roomId');
    
    const complaint = await Complaint.create({
      tenantId: req.user.id,
      roomId: tenant?.roomId?._id || null,
      category,
      title,
      description
    });

    res.status(201).json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Tenant: Get my complaints
export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ tenantId: req.user.id })
      .populate('roomId', 'roomNo')
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin/Warden: Get all complaints
export const getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate('tenantId', 'name email phone')
      .populate('roomId', 'roomNo')
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin/Warden: Update complaint status
export const updateComplaintStatus = async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    const validStatuses = ['open', 'in_progress', 'resolved'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status, adminNote: adminNote || '' },
      { new: true }
    ).populate('tenantId', 'name email phone')
     .populate('roomId', 'roomNo');

    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};