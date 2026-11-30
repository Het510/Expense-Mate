const { body, query } = require('express-validator');
const Transaction = require('../models/Transaction');
const { validate } = require('../middleware/validate');

const INCOME_CATEGORIES = ['Salary', 'Business', 'Freelance', 'Investment', 'Other Income'];
const EXPENSE_CATEGORIES = ['Food', 'Shopping', 'Transport', 'Education', 'Entertainment', 'Health', 'Bills', 'Rent', 'Other'];
const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

// Validation rules
const transactionValidation = [
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('description').optional().trim().isLength({ max: 200 }).withMessage('Description too long'),
  body('date').notEmpty().withMessage('Date is required').isISO8601().withMessage('Invalid date format'),
];

// @route POST /api/transactions
const createTransaction = async (req, res) => {
  try {
    const { type, amount, category, description, date, note } = req.body;

    const transaction = await Transaction.create({
      user: req.user._id,
      type,
      amount: parseFloat(amount),
      category,
      description: description || '',
      date: new Date(date),
      note: note || '',
    });

    res.status(201).json({
      success: true,
      message: 'Transaction added successfully!',
      transaction,
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ success: false, message: 'Failed to add transaction.' });
  }
};

// @route GET /api/transactions
const getTransactions = async (req, res) => {
  try {
    const {
      type,
      category,
      startDate,
      endDate,
      search,
      page = 1,
      limit = 50,
      sort = '-date',
    } = req.query;

    const filter = { user: req.user._id };

    if (type && ['income', 'expense'].includes(type)) filter.type = type;
    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { note: { $regex: search, $options: 'i' } },
      ];
    }
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Transaction.countDocuments(filter);
    const transactions = await Transaction.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: transactions.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      transactions,
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch transactions.' });
  }
};

// @route GET /api/transactions/:id
const getTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    res.json({ success: true, transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch transaction.' });
  }
};

// @route PUT /api/transactions/:id
const updateTransaction = async (req, res) => {
  try {
    const { type, amount, category, description, date, note } = req.body;

    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      {
        type,
        amount: parseFloat(amount),
        category,
        description: description || '',
        date: new Date(date),
        note: note || '',
      },
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    res.json({ success: true, message: 'Transaction updated!', transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update transaction.' });
  }
};

// @route DELETE /api/transactions/:id
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    res.json({ success: true, message: 'Transaction deleted successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete transaction.' });
  }
};

// @route GET /api/transactions/export
// Generates CSV or structured HTML/PDF data
const exportTransactions = async (req, res) => {
  try {
    const { format = 'csv', startDate, endDate } = req.query;
    const filter = { user: req.user._id };

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    const transactions = await Transaction.find(filter).sort('-date');

    if (format === 'csv') {
      const header = 'Date,Type,Category,Amount,Description,Notes\n';
      const rows = transactions
        .map((t) => {
          const d = new Date(t.date).toISOString().split('T')[0];
          const desc = `"${(t.description || '').replace(/"/g, '""')}"`;
          const note = `"${(t.note || '').replace(/"/g, '""')}"`;
          return `${d},${t.type},${t.category},${t.amount},${desc},${note}`;
        })
        .join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="expensemate_transactions.csv"');
      return res.send(header + rows);
    }

    // JSON/HTML summary for PDF conversion
    const totalIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    res.json({
      success: true,
      report: {
        generatedAt: new Date().toISOString(),
        totalTransactions: transactions.length,
        totalIncome,
        totalExpense,
        netSavings: totalIncome - totalExpense,
        transactions,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to export transactions' });
  }
};

module.exports = {
  createTransaction: [transactionValidation, validate, createTransaction],
  getTransactions,
  getTransaction,
  updateTransaction: [transactionValidation, validate, updateTransaction],
  deleteTransaction,
  exportTransactions,
};
