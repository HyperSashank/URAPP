
const createModel = require('./modelUtils');

const PersonalRecord = createModel('PersonalRecord');

module.exports = {
  ...PersonalRecord,

  async getByExercise(userId, exercise) {
    return PersonalRecord.findByUser(userId, {
      exercise
    });
  }
};
