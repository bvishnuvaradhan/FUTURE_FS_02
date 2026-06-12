import express from 'express';
import Lead from '../models/Lead.js';
import Activity from '../models/Activity.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Apply auth protection to all lead routes
router.use(protect);

// @desc    Get all leads (with search, filter, sort)
// @route   GET /api/leads
// @access  Private
router.get('/', async (req, res) => {
  const { q, status, priority, sortBy } = req.query;
  const query = {};

  // Search by name, email, or company (case insensitive)
  if (q) {
    query.$or = [
      { fullName: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
      { company: { $regex: q, $options: 'i' } },
    ];
  }

  // Filter by status (skip if 'All' or empty)
  if (status && status !== 'All') {
    query.status = status;
  }

  // Filter by priority (skip if 'All' or empty)
  if (priority && priority !== 'All') {
    query.priority = priority;
  }

  // Sorting
  let sortOption = { createdAt: -1 }; // default: newest first
  if (sortBy === 'oldest') {
    sortOption = { createdAt: 1 };
  } else if (sortBy === 'name') {
    sortOption = { fullName: 1 };
  } else if (sortBy === 'priority') {
    sortOption = { priority: 1 }; // Sorting order might need custom logic, but standard alphabetical works
  }

  try {
    const leads = await Lead.find(query).sort(sortOption);
    res.json({ success: true, count: leads.length, data: leads });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Get single lead details
// @route   GET /api/leads/:id
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }
    res.json({ success: true, data: lead });
  } catch (error) {
    console.error('Get lead detail error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Create new lead
// @route   POST /api/leads
// @access  Private
router.post('/', async (req, res) => {
  const { fullName, email, phone, company, source, status, priority, followUpDate } = req.body;

  try {
    const lead = await Lead.create({
      fullName,
      email,
      phone,
      company,
      source,
      status: status || 'New',
      priority: priority || 'Medium',
      followUpDate: followUpDate || null,
      createdBy: req.user._id,
    });

    // Create system log for creation
    await Activity.create({
      leadId: lead._id,
      type: 'system',
      title: 'Lead Created',
      content: `Lead added to the pipeline`,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, data: lead });
  } catch (error) {
    console.error('Create lead error:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Update lead details
// @route   PUT /api/leads/:id
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    const oldStatus = lead.status;
    const oldPriority = lead.priority;

    const { fullName, email, phone, company, source, status, priority, followUpDate } = req.body;

    // Apply updates
    if (fullName !== undefined) lead.fullName = fullName;
    if (email !== undefined) lead.email = email;
    if (phone !== undefined) lead.phone = phone;
    if (company !== undefined) lead.company = company;
    if (source !== undefined) lead.source = source;
    if (status !== undefined) lead.status = status;
    if (priority !== undefined) lead.priority = priority;
    if (followUpDate !== undefined) lead.followUpDate = followUpDate;

    const updatedLead = await lead.save();

    // Log status transitions
    if (status !== undefined && status !== oldStatus) {
      await Activity.create({
        leadId: lead._id,
        type: 'status_change',
        title: 'Status Changed',
        content: `${oldStatus} → ${status}`,
        createdBy: req.user._id,
      });
    }

    // Log priority transitions
    if (priority !== undefined && priority !== oldPriority) {
      await Activity.create({
        leadId: lead._id,
        type: 'priority_change',
        title: 'Priority Changed',
        content: `${oldPriority} → ${priority}`,
        createdBy: req.user._id,
      });
    }

    res.json({ success: true, data: updatedLead });
  } catch (error) {
    console.error('Update lead error:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Delete lead and activities
// @route   DELETE /api/leads/:id
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    await Lead.deleteOne({ _id: req.params.id });

    // Clean up timeline logs
    await Activity.deleteMany({ leadId: req.params.id });

    res.json({ success: true, message: 'Lead and associated activity logs successfully deleted' });
  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
