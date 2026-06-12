import express from 'express';
import Lead from '../models/Lead.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Apply auth protection
router.use(protect);

// @desc    Get dashboard metrics (KPIs, Charts, and Upcoming Follow-ups)
// @route   GET /api/analytics/dashboard
// @access  Private
router.get('/dashboard', async (req, res) => {
  try {
    // 1. KPI Counts
    const totalLeads = await Lead.countDocuments();
    const newLeads = await Lead.countDocuments({ status: 'New' });
    const contactedLeads = await Lead.countDocuments({ status: 'Contacted' });
    const convertedLeads = await Lead.countDocuments({ status: 'Converted' });
    const lostLeads = await Lead.countDocuments({ status: 'Lost' });

    // 2. Upcoming Follow-ups (today or future, sorted closest first)
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const upcomingFollowUps = await Lead.find({
      followUpDate: { $gte: todayStart },
    })
      .sort({ followUpDate: 1 })
      .limit(6);

    // 3. Status Distribution
    const statusGroup = await Lead.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const statusMap = { New: 0, Contacted: 0, Converted: 0, Lost: 0 };
    statusGroup.forEach((item) => {
      if (statusMap[item._id] !== undefined) {
        statusMap[item._id] = item.count;
      }
    });
    const statusDistribution = Object.keys(statusMap).map((key) => ({
      name: key,
      value: statusMap[key],
    }));

    // 4. Monthly Growth (Last 6 Months)
    // Find count of leads grouped by YYYY-MM
    const monthlyGroup = await Lead.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 6 },
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyGrowth = monthlyGroup.map((item) => {
      const [year, monthStr] = item._id.split('-');
      const monthIdx = parseInt(monthStr, 10) - 1;
      return {
        name: `${monthNames[monthIdx]} ${year.substring(2)}`,
        leads: item.count,
      };
    });

    res.json({
      success: true,
      data: {
        kpis: {
          totalLeads,
          newLeads,
          contactedLeads,
          convertedLeads,
          lostLeads,
        },
        upcomingFollowUps,
        statusDistribution,
        monthlyGrowth,
      },
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @desc    Get detailed metrics for Analytics page
// @route   GET /api/analytics/detailed
// @access  Private
router.get('/detailed', async (req, res) => {
  try {
    const totalLeads = await Lead.countDocuments();
    const convertedLeads = await Lead.countDocuments({ status: 'Converted' });
    const lostLeads = await Lead.countDocuments({ status: 'Lost' });

    // Conversion rate
    const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;

    // Start of current month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const leadsThisMonth = await Lead.countDocuments({
      createdAt: { $gte: startOfMonth },
    });

    const convertedThisMonth = await Lead.countDocuments({
      status: 'Converted',
      updatedAt: { $gte: startOfMonth },
    });

    const lostThisMonth = await Lead.countDocuments({
      status: 'Lost',
      updatedAt: { $gte: startOfMonth },
    });

    // Lead Source Effectiveness
    const sourceGroup = await Lead.aggregate([
      {
        $group: {
          _id: '$source',
          total: { $sum: 1 },
          converted: {
            $sum: {
              $cond: [{ $eq: ['$status', 'Converted'] }, 1, 0],
            },
          },
        },
      },
    ]);

    const leadSources = ['Website', 'LinkedIn', 'Instagram', 'Facebook', 'Referral', 'Email Campaign', 'Other'];
    const sourceMap = {};
    leadSources.forEach((src) => {
      sourceMap[src] = { source: src, total: 0, converted: 0, conversionRate: 0 };
    });

    sourceGroup.forEach((item) => {
      if (sourceMap[item._id]) {
        const rate = item.total > 0 ? Math.round((item.converted / item.total) * 100) : 0;
        sourceMap[item._id] = {
          source: item._id,
          total: item.total,
          converted: item.converted,
          conversionRate: rate,
        };
      }
    });

    const sourceMetrics = Object.values(sourceMap).sort((a, b) => b.total - a.total);

    // Priority Distribution
    const priorityGroup = await Lead.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    const priorityMap = { Low: 0, Medium: 0, High: 0 };
    priorityGroup.forEach((item) => {
      if (priorityMap[item._id] !== undefined) {
        priorityMap[item._id] = item.count;
      }
    });

    const priorityDistribution = Object.keys(priorityMap).map((key) => ({
      name: key,
      value: priorityMap[key],
    }));

    res.json({
      success: true,
      data: {
        totalLeads,
        conversionRate,
        leadsThisMonth,
        convertedThisMonth,
        lostLeadsCount: lostLeads,
        lostThisMonth,
        sourceMetrics,
        priorityDistribution,
      },
    });
  } catch (error) {
    console.error('Detailed analytics error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
