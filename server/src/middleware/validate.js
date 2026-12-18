const CATEGORIES = ['Food', 'Transport', 'Bills', 'Shopping', 'Health', 'Entertainment', 'Other'];

/** Validates and cleans an expense body. Responds 400 with field-level errors. */
function validateExpense(req, res, next) {
  const { title, amount, category, date, note } = req.body || {};
  const errors = {};
  const clean = {};

  if (typeof title !== 'string' || !title.trim()) errors.title = 'Title is required';
  else if (title.trim().length > 100) errors.title = 'Title must be 100 characters or fewer';
  else clean.title = title.trim();

  const num = typeof amount === 'string' && amount.trim() !== '' ? Number(amount) : amount;
  if (typeof num !== 'number' || !Number.isFinite(num)) errors.amount = 'Amount must be a number';
  else if (num <= 0) errors.amount = 'Amount must be greater than 0';
  else clean.amount = Math.round(num * 100) / 100;

  if (category !== undefined) {
    if (!CATEGORIES.includes(category)) errors.category = `Category must be one of: ${CATEGORIES.join(', ')}`;
    else clean.category = category;
  }

  if (date !== undefined && date !== '') {
    if (Number.isNaN(new Date(date).getTime())) errors.date = 'Date is not valid';
    else clean.date = new Date(date);
  }

  if (note !== undefined) {
    if (typeof note !== 'string' || note.length > 300) errors.note = 'Note must be text up to 300 characters';
    else clean.note = note.trim();
  }

  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }
  req.body = clean;
  next();
}

module.exports = { validateExpense };
