
const createModel = require('./modelUtils');

const NutritionLog = createModel('NutritionLog');

module.exports = {
  ...NutritionLog,

  async saveDailyNutrition(userId, date, nutrition) {
    const { ObjectId } = require('mongodb');

    const now = new Date();

    return NutritionLog.collection().updateOne(
      {
        userId: new ObjectId(userId),
        date
      },
      {
        $set: {
          protein: Number(nutrition.protein || 0),
          carbs: Number(nutrition.carbs || 0),
          fats: Number(nutrition.fats || 0),
          calories: Number(nutrition.calories || 0),
          fibre: Number(nutrition.fibre || 0),
          updatedAt: now
        },
        $setOnInsert: {
          createdAt: now
        }
      },
      { upsert: true }
    );
  },

  async getDailyNutrition(userId, date) {
    return NutritionLog.findOneByUser(userId, { date });
  }
};
