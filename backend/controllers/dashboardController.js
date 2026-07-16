const asyncHandler = require('express-async-handler');
const Lead = require('../models/Lead');

// @desc    Aggregate dashboard stats: counts, conversion rate, charts, recent activity
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalLeads,
    newLeads,
    contactedLeads,
    convertedLeads,
    lostLeads,
    sourceBreakdown,
    monthlyBreakdown,
    recentLeads,
  ] = await Promise.all([
    Lead.countDocuments(),
    Lead.countDocuments({ status: 'New' }),
    Lead.countDocuments({ status: 'Contacted' }),
    Lead.countDocuments({ status: 'Converted' }),
    Lead.countDocuments({ status: 'Lost' }),
    Lead.aggregate([{ $group: { _id: '$source', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Lead.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5, 1)) },
        },
      },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Lead.find().sort({ createdAt: -1 }).limit(5).select('name company status source createdAt'),
  ]);

  const conversionRate = totalLeads === 0 ? 0 : Math.round((convertedLeads / totalLeads) * 1000) / 10;

  // Build a stable last-6-months series, filling in months with zero leads
  const monthLabels = [];
  const monthMap = {};
  monthlyBreakdown.forEach((m) => {
    monthMap[`${m._id.year}-${m._id.month}`] = m.count;
  });
  const now = new Date();
  const monthlyChart = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    monthlyChart.push({
      month: d.toLocaleString('default', { month: 'short', year: '2-digit' }),
      count: monthMap[key] || 0,
    });
  }

  // Recent activity = latest notes across all leads
  const recentActivityAgg = await Lead.aggregate([
    { $unwind: '$notes' },
    { $sort: { 'notes.date': -1 } },
    { $limit: 8 },
    {
      $project: {
        _id: 0,
        leadId: '$_id',
        leadName: '$name',
        text: '$notes.text',
        date: '$notes.date',
      },
    },
  ]);

  res.json({
    success: true,
    data: {
      totalLeads,
      newLeads,
      contactedLeads,
      convertedLeads,
      lostLeads,
      conversionRate,
      sourceBreakdown: sourceBreakdown.map((s) => ({ source: s._id || 'Other', count: s.count })),
      monthlyChart,
      recentLeads,
      recentActivity: recentActivityAgg,
    },
  });
});

module.exports = { getDashboardStats };
