
const createModel = require('../utils/modelUtils');

const JournalEntry = createModel('JournalEntry');

module.exports = {
  ...JournalEntry,

  async getByDate(userId, date) {
    return JournalEntry.findOneByUser(userId, { date });
  },

  async getAllByUser(userId) {
    return JournalEntry.findByUser(userId, {});
  }
};
