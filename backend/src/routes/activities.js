import express from 'express';
import Activity from '../models/Activity.js';
import Lead from '../models/Lead.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Apply auth protection to all activity/note routes
router.use(protect);

// @desc    Get all activities for a lead (ordered newest first)
// @route   GET /api/activities/lead/:leadId
// @access  Private
router.get('/lead/:leadId', async (req, res) => {
  try {
    const activities = await Activity.find({ leadId: req.params.leadId })
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name email');

    res.json({ success: true, count: activities.length, data: activities });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Add a user note
// @route   POST /api/activities
// @access  Private
router.post('/', async (req, res) => {
  const { leadId, content } = req.body;

  if (!leadId || !content) {
    return res.status(400).json({ success: false, message: 'Lead ID and note content are required' });
  }

  try {
    // Verify lead exists
    const leadExists = await Lead.exists({ _id: leadId });
    if (!leadExists) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    const activity = await Activity.create({
      leadId,
      type: 'note',
      title: 'Note Added',
      content,
      createdBy: req.user._id,
    });

    const populatedActivity = await activity.populate('createdBy', 'name email');

    res.status(201).json({ success: true, data: populatedActivity });
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Update a user note
// @route   PUT /api/activities/:id
// @access  Private
router.put('/:id', async (req, res) => {
  const { content } = req.body;

  if (!content) {
    return res.status(400).json({ success: false, message: 'Content is required to update note' });
  }

  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    // Only allow editing user-created notes, not system logs
    if (activity.type !== 'note') {
      return res.status(400).json({ success: false, message: 'Only user notes can be modified' });
    }

    activity.content = content;
    const updatedActivity = await activity.save();
    const populatedActivity = await updatedActivity.populate('createdBy', 'name email');

    res.json({ success: true, data: populatedActivity });
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Delete a user note
// @route   DELETE /api/activities/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);

    if (!activity) {
      return res.status(404).json({ success: false, message: 'Activity not found' });
    }

    // Only allow deleting user-created notes, not system logs
    if (activity.type !== 'note') {
      return res.status(400).json({ success: false, message: 'Only user notes can be deleted' });
    }

    await Activity.deleteOne({ _id: req.params.id });

    res.json({ success: true, message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
