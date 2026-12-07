
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
  getOverview,
  saveBalance,
  saveExpenses,
  updateExpense,
  deleteExpense,
  createTransaction,
  getStatement,
  deleteTransaction
} = require('../controllers/financeController');

router.use(authMiddleware);

// Dashboard and monthly balance
router.get('/overview', getOverview);
router.put('/balance', saveBalance);

// Credit and debit transactions
router.post('/transactions', createTransaction);
router.get('/statement', getStatement);
router.delete('/transactions/:id', deleteTransaction);

// Backward-compatible expense endpoints
router.post('/expenses/bulk', saveExpenses);
router.put('/expenses/:id', updateExpense);
router.delete('/expenses/:id', deleteExpense);

module.exports = router;
