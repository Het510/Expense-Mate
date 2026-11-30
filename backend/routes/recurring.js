const express = require('express');
const router = express.Router();
const {
  createRecurring,
  getRecurring,
  updateRecurring,
  deleteRecurring,
  processRecurring,
} = require('../controllers/recurringController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(getRecurring).post(createRecurring);
router.post('/process', processRecurring);
router.route('/:id').put(updateRecurring).delete(deleteRecurring);

module.exports = router;
