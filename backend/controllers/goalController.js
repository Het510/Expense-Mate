const Goal = require('../models/Goal');

// @route POST /api/goals
const createGoal = async (req, res) => {
  try {
    const { title, targetAmount, currentAmount, targetDate, description, color } = req.body;
    const goal = await Goal.create({
      user: req.user._id,
      title: title.trim(),
      targetAmount: parseFloat(targetAmount),
      currentAmount: currentAmount ? parseFloat(currentAmount) : 0,
      targetDate: new Date(targetDate),
      description: description || '',
      color: color || '#1565C0',
    });
    res.status(201).json({ success: true, message: 'Savings goal created!', goal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to create goal' });
  }
};

// @route GET /api/goals
const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ user: req.user._id }).sort({ targetDate: 1 });
    const formatted = goals.map((g) => {
      const percentage = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
      const isCompleted = g.currentAmount >= g.targetAmount;
      return {
        ...g.toObject(),
        percentage: Math.min(percentage, 100),
        isCompleted,
        remaining: Math.max(g.targetAmount - g.currentAmount, 0),
      };
    });
    res.json({ success: true, goals: formatted });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch goals' });
  }
};

// @route PUT /api/goals/:id
const updateGoal = async (req, res) => {
  try {
    const { title, targetAmount, currentAmount, targetDate, description, color, status } = req.body;
    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      {
        ...(title && { title: title.trim() }),
        ...(targetAmount && { targetAmount: parseFloat(targetAmount) }),
        ...(currentAmount !== undefined && { currentAmount: parseFloat(currentAmount) }),
        ...(targetDate && { targetDate: new Date(targetDate) }),
        ...(description !== undefined && { description }),
        ...(color && { color }),
        ...(status && { status }),
      },
      { new: true, runValidators: true }
    );
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
    res.json({ success: true, message: 'Goal updated!', goal });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update goal' });
  }
};

// @route POST /api/goals/:id/contribute
const contributeGoal = async (req, res) => {
  try {
    const { amount } = req.body;
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      return res.status(400).json({ success: false, message: 'Please provide a valid contribution amount' });
    }
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });

    goal.currentAmount += num;
    if (goal.currentAmount >= goal.targetAmount) {
      goal.status = 'completed';
    }
    await goal.save();

    res.json({ success: true, message: 'Contribution added successfully!', goal });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add contribution' });
  }
};

// @route DELETE /api/goals/:id
const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
    res.json({ success: true, message: 'Goal deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete goal' });
  }
};

module.exports = {
  createGoal,
  getGoals,
  updateGoal,
  contributeGoal,
  deleteGoal,
};
