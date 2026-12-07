
const createModel = require('./modelUtils');

const DailyBalance = createModel('DailyBalance');

module.exports = {
  ...DailyBalance,

  async saveBalance(userId, amount, date) {
    const { ObjectId } = require('mongodb');

    const filter = {
      userId: new ObjectId(userId),
      date
    };

    const now = new Date();

    return DailyBalance.collection().updateOne(
      filter,
      {
        $set: {
          amount: Number(amount),
          updatedAt: now
        },
        $setOnInsert: {
          createdAt: now
        }
      },
      { upsert: true }
    );
  },

  async getBalance(userId, date) {
    return DailyBalance.findOneByUser(userId, { date });
  }
};
