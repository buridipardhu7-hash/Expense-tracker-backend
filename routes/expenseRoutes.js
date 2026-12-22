const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  createExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
} = require('../controllers/expenseController');

const router = express.Router();

router.use(protect); // ee file lo unna anni routes ki token compulsory

router.route('/').post(createExpense).get(getExpenses);
router.route('/:id').put(updateExpense).delete(deleteExpense);

module.exports = router;