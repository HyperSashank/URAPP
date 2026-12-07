
const createModel = require('./modelUtils');

const JournalEntry = createModel('JournalEntry');

module.exports = {
  ...JournalEntry,

  async getByDate(userId, date) {
    return JournalEntry.findByUser(userId, { date });
  },

  async getByCategory(userId, category) {
    return JournalEntry.findByUser(userId, {
      category
    });
  }
};
