const Expense = require('../models/Expense');

const ALLOWED_CATEGORIES = ['Food', 'Travel', 'Bills', 'Shopping', 'Other'];
const ALLOWED_SORT_FIELDS = ['amount', 'date'];


const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ------------------------------------------------------------
// POST /api/expenses  -> create
// ------------------------------------------------------------
const createExpense = async (req, res, next) => {
  try {
    const { title, amount, category, date } = req.body;

    // Validation
    if (!title || amount === undefined || !category) {
      return res.status(400).json({ success: false, message: 'Title, amount and category are required' });
    }
    if (typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ success: false, message: 'Title must be a non-empty string' });
    }
    if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be a number greater than 0' });
    }
    if (!ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`,
      });
    }
    if (date !== undefined && Number.isNaN(new Date(date).getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid date' });
    }

    const expense = await Expense.create({
      userId: req.user.id, // token nundi vachina id, body nundi kaadu (security)
      title: title.trim(),
      amount,
      category,
      date: date ? new Date(date) : undefined,
    });

    return res.status(201).json({ success: true, message: 'Expense created', data: expense });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------
// GET /api/expenses  -> list with filter, search, sort
// ------------------------------------------------------------
const getExpenses = async (req, res, next) => {
  try {
    const { category, search, sortBy, order } = req.query;

    
    const filter = { userId: req.user.id };

    // ?category=Food  (exact match)
    if (category) {
      if (!ALLOWED_CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`,
        });
      }
      filter.category = category;
    }

    
    if (search) {
      filter.title = { $regex: escapeRegex(search), $options: 'i' };
    }

    
    const sortField = sortBy || 'date';
    if (!ALLOWED_SORT_FIELDS.includes(sortField)) {
      return res.status(400).json({ success: false, message: 'sortBy must be either amount or date' });
    }
    if (order && !['asc', 'desc'].includes(order)) {
      return res.status(400).json({ success: false, message: 'order must be either asc or desc' });
    }
    const sortOrder = order === 'asc' ? 1 : -1; // default desc

    const expenses = await Expense.find(filter).sort({ [sortField]: sortOrder });

    return res.status(200).json({ success: true, count: expenses.length, data: expenses });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------
// PUT /api/expenses/:id  -> update (owner only)
// ------------------------------------------------------------
const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);

    
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    
    if (expense.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden: you cannot modify this expense' });
    }

    const { title, amount, category, date } = req.body;

    
    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim() === '') {
        return res.status(400).json({ success: false, message: 'Title must be a non-empty string' });
      }
      expense.title = title.trim();
    }
    if (amount !== undefined) {
      if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
        return res.status(400).json({ success: false, message: 'Amount must be a number greater than 0' });
      }
      expense.amount = amount;
    }
    if (category !== undefined) {
      if (!ALLOWED_CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`,
        });
      }
      expense.category = category;
    }
    if (date !== undefined) {
      if (Number.isNaN(new Date(date).getTime())) {
        return res.status(400).json({ success: false, message: 'Invalid date' });
      }
      expense.date = new Date(date);
    }

    const updated = await expense.save();

    return res.status(200).json({ success: true, message: 'Expense updated', data: updated });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------
// DELETE /api/expenses/:id  -> delete (owner only)
// ------------------------------------------------------------
const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    if (expense.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden: you cannot delete this expense' });
    }

    await expense.deleteOne();

    return res.status(200).json({ success: true, message: 'Expense deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createExpense, getExpenses, updateExpense, deleteExpense };