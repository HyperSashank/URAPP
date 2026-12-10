
const createModel = require('../utils/modelUtils');
const Workout = createModel('Workout');

module.exports = {
  ...Workout,

  async getByDate(userId, date) {
    return Workout.findByUser(userId, { date });
  },

  async getByMuscleGroup(userId, muscleGroup) {
    return Workout.findByUser(userId, {
      muscleGroup
    });
  }
};
