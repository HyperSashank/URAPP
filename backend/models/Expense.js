
const createModel = require('./modelUtils');

const Expense = createModel('Expense');

module.exports = {
  ...Expense,

  async getByDate(userId, date) {
    return Expense.findByUser(userId, { date });
  },

  async getByMonth(userId, month) {
    return Expense.findByUser(userId, {
      date: {
        $regex: `^${month}`
      }
    });
  },

  async getTotalByDate(userId, date) {
    const { ObjectId } = require('mongodb');

    const result = await Expense.collection().aggregate([
      {
        $match: {
          userId: new ObjectId(userId),
          date
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]).toArray();

    return result[0]?.total || 0;
  },

  async getTotalByUser(userId) {
    const { ObjectId } = require('mongodb');

    const result = await Expense.collection().aggregate([
      {
        $match: {
          userId: new ObjectId(userId)
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]).toArray();

    return result[0]?.total || 0;
  }
};
