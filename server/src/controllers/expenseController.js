const mongoose = require('mongoose');
const Expense = require('../models/Expense');

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const httpError = (status, message) => Object.assign(new Error(message), { status });

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function assertValidId(id) {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid expense id');
}

/** Builds a Mongo filter from ?category=&search=&from=&to= */
function buildFilter({ category, search, from, to }) {
  const filter = {};
  if (category) filter.category = category;
  if (search) filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
  if (from || to) {
    filter.date = {};
    if (from) {
      const d = new Date(from);
      if (Number.isNaN(d.getTime())) throw httpError(400, '"from" is not a valid date');
      filter.date.$gte = d;
    }
    if (to) {
      const d = new Date(to);
      if (Number.isNaN(d.getTime())) throw httpError(400, '"to" is not a valid date');
      d.setHours(23, 59, 59, 999);
      filter.date.$lte = d;
    }
  }
  return filter;
}

exports.listExpenses = asyncHandler(async (req, res) => {
  const expenses = await Expense.find(buildFilter(req.query)).sort({ date: -1, createdAt: -1 });
  res.json(expenses);
});

exports.getSummary = asyncHandler(async (req, res) => {
  const rows = await Expense.aggregate([
    { $match: buildFilter(req.query) },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
  const byCategory = rows.map((r) => ({ category: r._id, total: r.total, count: r.count }));
  const total = byCategory.reduce((sum, r) => sum + r.total, 0);
  const count = byCategory.reduce((sum, r) => sum + r.count, 0);
  res.json({ total, count, byCategory });
});

exports.createExpense = asyncHandler(async (req, res) => {
  const expense = await Expense.create(req.body);
  res.status(201).json(expense);
});

exports.updateExpense = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const expense = await Expense.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!expense) throw httpError(404, 'Expense not found');
  res.json(expense);
});

exports.deleteExpense = asyncHandler(async (req, res) => {
  assertValidId(req.params.id);
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) throw httpError(404, 'Expense not found');
  res.json({ message: 'Expense deleted', id: req.params.id });
});
