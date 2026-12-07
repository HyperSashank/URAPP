
const { ObjectId } = require('mongodb');
const createModel = require('./modelUtils');

const MonthlyBalance = createModel('MonthlyBalance');

module.exports = {
  ...MonthlyBalance,

  // Get a user's starting balance for a particular month
  async getByMonth(userId, month) {
    return MonthlyBalance.collection().findOne({
      userId: new ObjectId(userId),
      month
    });
  },

  // Create or update the monthly starting balance
  async saveMonthlyBalance(userId, amount, month) {
    const now = new Date();

    const filter = {
      userId: new ObjectId(userId),
      month
    };

    await MonthlyBalance.collection().updateOne(
      filter,
      {
        $set: {
          amount: Number(amount),
          updatedAt: now
        },
        $setOnInsert: {
          userId: new ObjectId(userId),
          month,
          createdAt: now
        }
      },
      {
        upsert: true
      }
    );

    return this.getByMonth(userId, month);
  },

  // Get all monthly balances for a user
  async getAllMonthlyBalances(userId) {
    return MonthlyBalance.collection()
      .find({
        userId: new ObjectId(userId)
      })
      .sort({ month: -1 })
      .toArray();
  },

  // Check whether a monthly starting balance exists
  async hasMonthlyBalance(userId, month) {
    const balance = await this.getByMonth(userId, month);
    return Boolean(balance);
  }
};
