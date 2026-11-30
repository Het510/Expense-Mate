const express = require('express');
const router = express.Router();
const {
  createGoal,
  getGoals,
  updateGoal,
  contributeGoal,
  deleteGoal,
} = require('../controllers/goalController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(getGoals).post(createGoal);
router.route('/:id').put(updateGoal).delete(deleteGoal);
router.post('/:id/contribute', contributeGoal);

module.exports = router;
