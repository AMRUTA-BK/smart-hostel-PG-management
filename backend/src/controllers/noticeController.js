import Notice from '../models/Notice.js';

// Admin: Create notice
export const createNotice = async (req, res) => {
  try {
    const { title, content, priority } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }
    const notice = await Notice.create({
      adminId: req.user.id,
      title,
      content,
      priority: priority || 'normal'
    });
    res.status(201).json(notice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// All: Get all active notices
export const getNotices = async (req, res) => {
  try {
    const notices = await Notice.find({ isActive: true })
      .populate('adminId', 'name')
      .sort({ createdAt: -1 });
    res.json(notices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin: Delete notice (soft delete)
export const deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!notice) return res.status(404).json({ message: 'Notice not found' });
    res.json({ message: 'Notice deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};