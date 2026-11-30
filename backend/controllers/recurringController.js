const RecurringTransaction = require('../models/RecurringTransaction');
const Transaction = require('../models/Transaction');

// @route POST /api/recurring
const createRecurring = async (req, res) => {
  try {
    const { type, amount, category, description, frequency, startDate, note } = req.body;
    const item = await RecurringTransaction.create({
      user: req.user._id,
      type,
      amount: parseFloat(amount),
      category,
      description: description || '',
      frequency: frequency || 'monthly',
      startDate: startDate ? new Date(startDate) : new Date(),
      note: note || '',
      isActive: true,
    });
    res.status(201).json({ success: true, message: 'Recurring transaction scheduled!', recurring: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to create recurring transaction' });
  }
};

// @route GET /api/recurring
const getRecurring = async (req, res) => {
  try {
    const items = await RecurringTransaction.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, recurring: items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch recurring transactions' });
  }
};

// @route PUT /api/recurring/:id
const updateRecurring = async (req, res) => {
  try {
    const { type, amount, category, description, frequency, isActive, note } = req.body;
    const item = await RecurringTransaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      {
        ...(type && { type }),
        ...(amount && { amount: parseFloat(amount) }),
        ...(category && { category }),
        ...(description !== undefined && { description }),
        ...(frequency && { frequency }),
        ...(isActive !== undefined && { isActive }),
        ...(note !== undefined && { note }),
      },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, message: 'Updated successfully!', recurring: item });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update' });
  }
};

// @route DELETE /api/recurring/:id
const deleteRecurring = async (req, res) => {
  try {
    const item = await RecurringTransaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!item) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, message: 'Deleted successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete' });
  }
};

// @route POST /api/recurring/process
// Generates actual transactions from recurring entries without duplication
const processRecurring = async (req, res) => {
  try {
    const active = await RecurringTransaction.find({ user: req.user._id, isActive: true });
    const now = new Date();
    const created = [];

    for (const rec of active) {
      const last = rec.lastGeneratedDate || rec.startDate;
      const diffMs = now.getTime() - new Date(last).getTime();
      let shouldGenerate = false;

      if (rec.frequency === 'daily' && diffMs >= 24 * 60 * 60 * 1000) shouldGenerate = true;
      else if (rec.frequency === 'weekly' && diffMs >= 7 * 24 * 60 * 60 * 1000) shouldGenerate = true;
      else if (rec.frequency === 'monthly' && diffMs >= 28 * 24 * 60 * 60 * 1000) shouldGenerate = true;
      else if (!rec.lastGeneratedDate) shouldGenerate = true; // first time run

      if (shouldGenerate) {
        const tx = await Transaction.create({
          user: req.user._id,
          type: rec.type,
          amount: rec.amount,
          category: rec.category,
          description: rec.description ? `${rec.description} (Recurring)` : 'Recurring Transaction',
          date: now,
          note: rec.note || '',
        });
        rec.lastGeneratedDate = now;
        await rec.save();
        created.push(tx);
      }
    }

    res.json({ success: true, message: `Processed recurring transactions: ${created.length} created`, count: created.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to process recurring transactions' });
  }
};

module.exports = {
  createRecurring,
  getRecurring,
  updateRecurring,
  deleteRecurring,
  processRecurring,
};
