const router = require('express').Router();
const c = require('../controllers/expenseController');
const { validateExpense } = require('../middleware/validate');

router.get('/summary', c.getSummary); // must come before /:id
router.route('/').get(c.listExpenses).post(validateExpense, c.createExpense);
router.route('/:id').put(validateExpense, c.updateExpense).delete(c.deleteExpense);

module.exports = router;
