
const createModel = require('./modelUtils');

const Questionnaire = createModel('Questionnaire');

module.exports = {
  ...Questionnaire,

  async getLatest(userId) {
    const records = await Questionnaire.findByUser(userId);

    return records[0] || null;
  }
};
