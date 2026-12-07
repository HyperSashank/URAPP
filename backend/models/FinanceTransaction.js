
const createModel = require('./modelUtils');

const FinanceTransaction = createModel('FinanceTransaction');

module.exports = {
  ...FinanceTransaction,

  async getByMonth(userId, month) {
    return FinanceTransaction.findByUser(userId, {
      date: { $regex: `^${month}` }
    });
  }
};
