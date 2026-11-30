const { body } = require('express-validator');
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const { validate } = require('../middleware/validate');

const budgetValidation = [
  body('month').isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
  body('year').isInt({ min: 2020, max: 2100 }).withMessage('Invalid year'),
  body('totalBudget').isFloat({ min: 0 }).withMessage('Budget must be a positive number'),
];

// @route POST /api/budgets
const createBudget = async (req, res) => {
  try {
    const { month, year, totalBudget, categoryBudgets, notes } = req.body;

    // Check if budget already exists for this month/year
    const existing = await Budget.findOne({ user: req.user._id, month, year });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Budget for this month already exists. Please update instead.',
      });
    }

    const budget = await Budget.create({
      user: req.user._id,
      month: parseInt(month),
      year: parseInt(year),
      totalBudget: parseFloat(totalBudget),
      categoryBudgets: categoryBudgets || [],
      notes: notes || '',
    });

    res.status(201).json({ success: true, message: 'Budget created!', budget });
  } catch (error) {
    console.error('Create budget error:', error);
    res.status(500).json({ success: false, message: 'Failed to create budget.' });
  }
};

// @route GET /api/budgets
const getBudgets = async (req, res) => {
  try {
    const { month, year } = req.query;
    const filter = { user: req.user._id };
    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);

    const budgets = await Budget.find(filter).sort({ year: -1, month: -1 });

    // For each budget, calculate amount spent
    const budgetsWithSpent = await Promise.all(
      budgets.map(async (budget) => {
        const startDate = new Date(budget.year, budget.month - 1, 1);
        const endDate = new Date(budget.year, budget.month, 0, 23, 59, 59);

        // Overall expenses for month
        const result = await Transaction.aggregate([
          {
            $match: {
              user: req.user._id,
              type: 'expense',
              date: { $gte: startDate, $lte: endDate },
            },
          },
          { $group: { _id: null, totalSpent: { $sum: '$amount' } } },
        ]);

        // Category-wise expenses for month
        const categoryExpenses = await Transaction.aggregate([
          {
            $match: {
              user: req.user._id,
              type: 'expense',
              date: { $gte: startDate, $lte: endDate },
            },
          },
          { $group: { _id: '$category', spent: { $sum: '$amount' } } },
        ]);

        const totalSpent = result.length > 0 ? result[0].totalSpent : 0;
        const remaining = budget.totalBudget - totalSpent;
        const percentage = budget.totalBudget > 0 ? (totalSpent / budget.totalBudget) * 100 : 0;

        // Process individual category budgets
        const categoryBudgetsWithSpent = (budget.categoryBudgets || []).map((cb) => {
          const match = categoryExpenses.find((ce) => ce._id === cb.category);
          const catSpent = match ? match.spent : 0;
          const catRemaining = cb.amount - catSpent;
          const catPct = cb.amount > 0 ? (catSpent / cb.amount) * 100 : 0;
          return {
            category: cb.category,
            amount: cb.amount,
            spent: catSpent,
            remaining: catRemaining,
            percentage: Math.min(catPct, 100),
            isNearLimit: catPct >= 80 && catPct < 100,
            isExceeded: catSpent > cb.amount,
          };
        });

        return {
          ...budget.toObject(),
          totalSpent,
          remaining,
          percentage: Math.min(percentage, 100),
          isNearLimit: percentage >= 80 && percentage < 100,
          isExceeded: totalSpent > budget.totalBudget,
          categoryBudgets: categoryBudgetsWithSpent,
        };
      })
    );

    res.json({ success: true, budgets: budgetsWithSpent });
  } catch (error) {
    console.error('Get budgets error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch budgets.' });
  }
};

// @route PUT /api/budgets/:id
const updateBudget = async (req, res) => {
  try {
    const { totalBudget, categoryBudgets, notes } = req.body;

    const budget = await Budget.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      {
        totalBudget: parseFloat(totalBudget),
        categoryBudgets: categoryBudgets || [],
        notes: notes || '',
      },
      { new: true, runValidators: true }
    );

    if (!budget) {
      return res.status(404).json({ success: false, message: 'Budget not found.' });
    }

    res.json({ success: true, message: 'Budget updated!', budget });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update budget.' });
  }
};

// @route DELETE /api/budgets/:id
const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!budget) {
      return res.status(404).json({ success: false, message: 'Budget not found.' });
    }
    res.json({ success: true, message: 'Budget deleted!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete budget.' });
  }
};

module.exports = {
  createBudget: [budgetValidation, validate, createBudget],
  getBudgets,
  updateBudget,
  deleteBudget,
};
