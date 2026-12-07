
const createModel = require('./modelUtils');

const Meal = createModel('Meal');

module.exports = {
  ...Meal,

  async getByDate(userId, date) {
    return Meal.findByUser(userId, { date });
  },

  async getByType(userId, date, mealType) {
    return Meal.findByUser(userId, {
      date,
      mealType
    });
  }
};
