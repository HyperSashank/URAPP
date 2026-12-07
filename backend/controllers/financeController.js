
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');

const isValidDate = (date) => {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date;
};

const isValidMonth = (month) => {
  return typeof month === 'string' &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
};

const getUserId = (req) => new ObjectId(req.user.id);

const getMonthRange = (month) => ({
  start: `${month}-01`,
  end: `${month}-31`
});

const getMonthTransactions = async (db, userId, month) => {
  const { start, end } = getMonthRange(month);

  const [newTransactions, oldExpenses] = await Promise.all([
    db.collection('FinanceTransaction')
      .find({
        userId,
        date: { $gte: start, $lte: end }
      })
      .toArray(),

    db.collection('Expense')
      .find({
        userId,
        date: { $gte: start, $lte: end }
      })
      .toArray()
  ]);

  const formattedNew = newTransactions.map((item) => ({
    ...item,
    type: item.type,
    description: item.description || item.message || '',
    legacy: false
  }));

 const formattedOld = oldExpenses.map((item) => ({
  ...item,
  type: 'debit',
  description: item.message || '',
  hasOriginalCreatedAt: Boolean(item.createdAt),
  createdAt: item.createdAt || new Date(`${item.date}T12:00:00.000Z`),
  legacy: true
}));

  return [...formattedNew, ...formattedOld].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
};

const getMonthBalanceSummary = async (db, userId, month) => {
  const monthlyBalance = await db.collection('MonthlyBalance').findOne({
    userId,
    month
  });

  if (!monthlyBalance) {
    return {
      startingBalance: 0,
      balanceUpdatedAt: null,
      currentBalance: 0,
      credits: 0,
      debits: 0
    };
  }

  const { start, end } = getMonthRange(month);
  const baselineTime = monthlyBalance.updatedAt || monthlyBalance.createdAt;

  const transactions = await db.collection('FinanceTransaction')
    .find({
      userId,
      date: { $gte: start, $lte: end },
      createdAt: { $gt: baselineTime }
    })
    .toArray();

  // Include legacy expenses entered after the balance baseline.
  const legacyExpenses = await db.collection('Expense')
    .find({
      userId,
      date: { $gte: start, $lte: end },
      createdAt: { $gt: baselineTime }
    })
    .toArray();

  const credits = transactions
    .filter((item) => item.type === 'credit')
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const newDebits = transactions
    .filter((item) => item.type === 'debit')
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const oldDebits = legacyExpenses.reduce(
    (sum, item) => sum + Number(item.amount),
    0
  );

  const debits = newDebits + oldDebits;

  return {
    startingBalance: Number(monthlyBalance.amount),
    balanceUpdatedAt: baselineTime,
    currentBalance: Number(monthlyBalance.amount) + credits - debits,
    credits,
    debits
  };
};

// GET /api/finance/overview?date=YYYY-MM-DD
const getOverview = async (req, res, next) => {
  try {
    const date = req.query.date;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: 'A valid date in YYYY-MM-DD format is required.'
      });
    }

    const db = getDB();
    const userId = getUserId(req);
    const month = date.slice(0, 7);
    const { start, end } = getMonthRange(month);

    const [balance, transactions, dailyTotal, monthlySummary, allTime] =
      await Promise.all([
        db.collection('MonthlyBalance').findOne({ userId, month }),

        db.collection('Expense')
          .find({ userId, date })
          .sort({ createdAt: -1 })
          .toArray(),

        db.collection('Expense').aggregate([
          { $match: { userId, date } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]).toArray(),

        getMonthBalanceSummary(db, userId, month),

        db.collection('FinanceTransaction').aggregate([
          { $match: { userId } },
          {
            $group: {
              _id: '$type',
              total: { $sum: '$amount' }
            }
          }
        ]).toArray()
      ]);

    const newDayTransactions = await db.collection('FinanceTransaction')
      .find({ userId, date })
      .toArray();

    const dayTransactions = [
      ...transactions.map((item) => ({
        ...item,
        type: 'debit',
        description: item.message || '',
        legacy: true
      })),
      ...newDayTransactions
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const allCredits = allTime.find((item) => item._id === 'credit')?.total || 0;
    const allDebits = allTime.find((item) => item._id === 'debit')?.total || 0;

    return res.status(200).json({
      success: true,
      data: {
        month,
        balance: monthlySummary.currentBalance,
        startingBalance: monthlySummary.startingBalance,
        balanceUpdatedAt: monthlySummary.balanceUpdatedAt,
        monthlyCredits: monthlySummary.credits,
        monthlyDebits: monthlySummary.debits,
        expenses: dayTransactions,
        todaySpent: dailyTotal[0]?.total || 0,
        monthSpent: monthlySummary.debits,
        totalSpent: allDebits,
        totalCredits: allCredits,
        totalDebits: allDebits,
        monthlyBalanceExists: Boolean(balance)
      }
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/finance/balance
const saveBalance = async (req, res, next) => {
  try {
    const { month, amount } = req.body || {};

    if (!isValidMonth(month)) {
      return res.status(400).json({
        success: false,
        message: 'A valid month in YYYY-MM format is required.'
      });
    }

    if (
      amount === undefined ||
      amount === null ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid non-negative starting balance.'
      });
    }

    const db = getDB();
    const userId = getUserId(req);
    const now = new Date();

    await db.collection('MonthlyBalance').updateOne(
      { userId, month },
      {
        $set: {
          amount: Number(amount),
          updatedAt: now
        },
        $setOnInsert: {
          userId,
          month,
          createdAt: now
        }
      },
      { upsert: true }
    );

    const summary = await getMonthBalanceSummary(db, userId, month);

    return res.status(200).json({
      success: true,
      message: 'Monthly starting balance saved successfully.',
      data: summary
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/finance/transactions
const createTransaction = async (req, res, next) => {
  try {
    const { type, date, amount, category, description } = req.body || {};

    const numericAmount = Number(amount);

    if (!['credit', 'debit'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Transaction type must be credit or debit.'
      });
    }

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: 'A valid transaction date is required.'
      });
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid positive amount.'
      });
    }

    if (
      typeof category !== 'string' ||
      !category.trim() ||
      typeof description !== 'string' ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Category and description are required.'
      });
    }

    const now = new Date();
    const userId = getUserId(req);

    const document = {
      userId,
      type,
      date,
      amount: numericAmount,
      category: category.trim(),
      description: description.trim(),
      createdAt: now,
      updatedAt: now
    };

    const result = await getDB()
      .collection('FinanceTransaction')
      .insertOne(document);

    return res.status(201).json({
      success: true,
      message: type === 'credit'
        ? 'Money credited successfully.'
        : 'Expense recorded successfully.',
      data: {
        ...document,
        _id: result.insertedId
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/finance/statement?month=YYYY-MM
const getStatement = async (req, res, next) => {
  try {
    const month = req.query.month;

    if (!isValidMonth(month)) {
      return res.status(400).json({
        success: false,
        message: 'A valid month in YYYY-MM format is required.'
      });
    }

    const db = getDB();
    const userId = getUserId(req);

    const [transactions, summary] = await Promise.all([
      getMonthTransactions(db, userId, month),
      getMonthBalanceSummary(db, userId, month)
    ]);

    const credits = transactions
      .filter((item) => item.type === 'credit')
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const debits = transactions
      .filter((item) => item.type === 'debit')
      .reduce((sum, item) => sum + Number(item.amount), 0);

    return res.status(200).json({
      success: true,
      data: {
        month,
        startingBalance: summary.startingBalance,
        balanceUpdatedAt: summary.balanceUpdatedAt,
        currentBalance: summary.currentBalance,
        totalCredits: credits,
        totalDebits: debits,
        netChange: credits - debits,
        transactions
      }
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/finance/transactions/:id
const deleteTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid transaction ID.'
      });
    }

    const result = await getDB().collection('FinanceTransaction').deleteOne({
      _id: new ObjectId(id),
      userId: getUserId(req)
    });

    if (!result.deletedCount) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// Existing bulk expense endpoint retained for compatibility.
const saveExpenses = async (req, res, next) => {
  try {
    const { expenses } = req.body || {};

    if (!Array.isArray(expenses) || expenses.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one expense is required.'
      });
    }

    if (expenses.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'You can save up to 100 expenses at a time.'
      });
    }

    const userId = getUserId(req);
    const now = new Date();

    const documents = [];

    for (const item of expenses) {
      const amount = Number(item.amount);

      if (
        !isValidDate(item.date) ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        typeof item.category !== 'string' ||
        !item.category.trim() ||
        typeof item.message !== 'string' ||
        !item.message.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Each expense needs a valid date, positive amount, category and message.'
        });
      }

      documents.push({
        userId,
        type: 'debit',
        date: item.date,
        amount,
        category: item.category.trim(),
        description: item.message.trim(),
        createdAt: now,
        updatedAt: now
      });
    }

    const result = await getDB()
      .collection('FinanceTransaction')
      .insertMany(documents);

    return res.status(201).json({
      success: true,
      message: `${result.insertedCount} expense(s) saved successfully.`,
      data: {
        insertedCount: result.insertedCount
      }
    });
  } catch (error) {
    next(error);
  }
};

// Legacy Expense update endpoint retained.
const updateExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { date, amount, category, message } = req.body || {};

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense ID.'
      });
    }

    const numericAmount = Number(amount);

    if (
      !isValidDate(date) ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      typeof category !== 'string' ||
      !category.trim() ||
      typeof message !== 'string' ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid expense details.'
      });
    }

    const result = await getDB().collection('Expense').updateOne(
      {
        _id: new ObjectId(id),
        userId: getUserId(req)
      },
      {
        $set: {
          date,
          amount: numericAmount,
          category: category.trim(),
          message: message.trim(),
          updatedAt: new Date()
        }
      }
    );

    if (!result.matchedCount) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Expense updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// Legacy Expense delete endpoint retained.
const deleteExpense = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense ID.'
      });
    }

    const result = await getDB().collection('Expense').deleteOne({
      _id: new ObjectId(id),
      userId: getUserId(req)
    });

    if (!result.deletedCount) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Expense deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOverview,
  saveBalance,
  saveExpenses,
  updateExpense,
  deleteExpense,
  createTransaction,
  getStatement,
  deleteTransaction
};
