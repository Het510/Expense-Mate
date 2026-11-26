const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');

// @route GET /api/dashboard/summary
const getSummary = async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfMonth = new Date(currentYear, currentMonth, 0, 23, 59, 59);

    // All-time aggregation
    const allTimeAgg = await Transaction.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpense = 0;
    allTimeAgg.forEach((item) => {
      if (item._id === 'income') totalIncome = item.total;
      if (item._id === 'expense') totalExpense = item.total;
    });

    // Monthly aggregation
    const monthlyAgg = await Transaction.aggregate([
      { $match: { user: userId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    let monthlyIncome = 0;
    let monthlyExpense = 0;
    monthlyAgg.forEach((item) => {
      if (item._id === 'income') monthlyIncome = item.total;
      if (item._id === 'expense') monthlyExpense = item.total;
    });

    // Recent transactions (last 5)
    const recentTransactions = await Transaction.find({ user: userId })
      .sort({ date: -1 })
      .limit(5);

    // Current month budget
    const budget = await Budget.findOne({ user: userId, month: currentMonth, year: currentYear });
    let budgetInfo = null;
    if (budget) {
      const remaining = budget.totalBudget - monthlyExpense;
      budgetInfo = {
        totalBudget: budget.totalBudget,
        spent: monthlyExpense,
        remaining,
        percentage: Math.min((monthlyExpense / budget.totalBudget) * 100, 100),
        isExceeded: monthlyExpense > budget.totalBudget,
      };
    }

    res.json({
      success: true,
      summary: {
        totalBalance: totalIncome - totalExpense,
        totalIncome,
        totalExpense,
        totalSavings: totalIncome - totalExpense,
        monthly: {
          income: monthlyIncome,
          expense: monthlyExpense,
          savings: monthlyIncome - monthlyExpense,
          month: currentMonth,
          year: currentYear,
        },
        budget: budgetInfo,
        recentTransactions,
      },
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard data.' });
  }
};

// @route GET /api/dashboard/analytics
const getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    const { year } = req.query;
    const targetYear = parseInt(year) || new Date().getFullYear();

    const startOfYear = new Date(targetYear, 0, 1);
    const endOfYear = new Date(targetYear, 11, 31, 23, 59, 59);

    // Monthly income & expense for the year
    const monthlyData = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          date: { $gte: startOfYear, $lte: endOfYear },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.month': 1 } },
    ]);

    // Build monthly arrays (12 months)
    const monthlyIncome = new Array(12).fill(0);
    const monthlyExpense = new Array(12).fill(0);
    monthlyData.forEach((item) => {
      const idx = item._id.month - 1;
      if (item._id.type === 'income') monthlyIncome[idx] = item.total;
      if (item._id.type === 'expense') monthlyExpense[idx] = item.total;
    });

    // Category-wise expense (current year)
    const categoryExpense = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          type: 'expense',
          date: { $gte: startOfYear, $lte: endOfYear },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
        },
      },
      { $sort: { total: -1 } },
    ]);

    // Category-wise income (current year)
    const categoryIncome = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          type: 'income',
          date: { $gte: startOfYear, $lte: endOfYear },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const totalYearlyIncome = monthlyIncome.reduce((a, b) => a + b, 0);
    const totalYearlyExpense = monthlyExpense.reduce((a, b) => a + b, 0);

    res.json({
      success: true,
      analytics: {
        year: targetYear,
        monthlyIncome,
        monthlyExpense,
        totalIncome: totalYearlyIncome,
        totalExpense: totalYearlyExpense,
        totalSavings: totalYearlyIncome - totalYearlyExpense,
        categoryExpense: categoryExpense.map((c) => ({ category: c._id, amount: c.total })),
        categoryIncome: categoryIncome.map((c) => ({ category: c._id, amount: c.total })),
      },
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch analytics data.' });
  }
};

module.exports = { getSummary, getAnalytics };
