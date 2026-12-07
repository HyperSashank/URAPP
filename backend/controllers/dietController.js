const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');

const isValidDate = (date) => {
  if (
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) return false;

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date;
};

const getUserId = (req) => new ObjectId(req.user.id);

const calculateTotals = (meals) => {
  return meals.reduce((totals, meal) => {
    totals.calories += Number(meal.calories) || 0;
    totals.protein += Number(meal.protein) || 0;
    totals.carbs += Number(meal.carbs) || 0;
    totals.fats += Number(meal.fats) || 0;

    return totals;
  }, {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0
  });
};

const DEFAULT_GOALS = {
  calories: 2100,
  protein: 70,
  carbs: 200,
  fats: 55
};

// GET /api/diet/overview?date=YYYY-MM-DD
const getOverview = async (req, res, next) => {
  try {
    const { date } = req.query;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: 'A valid date is required.'
      });
    }

    const db = getDB();
    const userId = getUserId(req);

    const [meals, nutritionLog] = await Promise.all([
      db.collection('Meal')
        .find({ userId, date })
        .sort({ createdAt: -1 })
        .toArray(),

      db.collection('NutritionLog')
        .findOne({ userId, date })
    ]);

    const totals = calculateTotals(meals);

    return res.status(200).json({
      success: true,
      data: {
        date,
        meals: meals.map((meal) => ({
          ...meal,
          _id: meal._id.toString()
        })),
        totals,
        goals: nutritionLog?.goals || DEFAULT_GOALS
      }
    });

  } catch (error) {
    next(error);
  }
};

// POST /api/diet/meals
const createMeal = async (req, res, next) => {
  try {
    const {
      date,
      mealType,
      foodName,
      quantity,
      calories,
      protein,
      carbs,
      fats
    } = req.body || {};

    const validMealTypes = [
      'breakfast',
      'lunch',
      'dinner',
      'snacks'
    ];

    const numeric = {
      calories: Number(calories),
      protein: Number(protein),
      carbs: Number(carbs),
      fats: Number(fats)
    };

    if (
      !isValidDate(date) ||
      !validMealTypes.includes(mealType) ||
      typeof foodName !== 'string' ||
      !foodName.trim() ||
      typeof quantity !== 'string' ||
      !quantity.trim() ||
      Object.values(numeric).some(
        value => !Number.isFinite(value) || value < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid meal details.'
      });
    }

    const now = new Date();

    const document = {
      userId: getUserId(req),
      date,
      mealType,
      foodName: foodName.trim(),
      quantity: quantity.trim(),
      ...numeric,
      createdAt: now,
      updatedAt: now
    };

    const result = await getDB()
      .collection('Meal')
      .insertOne(document);

    return res.status(201).json({
      success: true,
      message: 'Meal added successfully.',
      data: {
        ...document,
        _id: result.insertedId.toString()
      }
    });

  } catch (error) {
    next(error);
  }
};

// PUT /api/diet/meals/:id
const updateMeal = async (req, res, next) => {
  try {
    const { id } = req.params;

    const {
      date,
      mealType,
      foodName,
      quantity,
      calories,
      protein,
      carbs,
      fats
    } = req.body || {};

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid meal ID.'
      });
    }

    const validMealTypes = [
      'breakfast',
      'lunch',
      'dinner',
      'snacks'
    ];

    const numeric = {
      calories: Number(calories),
      protein: Number(protein),
      carbs: Number(carbs),
      fats: Number(fats)
    };

    if (
      !isValidDate(date) ||
      !validMealTypes.includes(mealType) ||
      typeof foodName !== 'string' ||
      !foodName.trim() ||
      typeof quantity !== 'string' ||
      !quantity.trim() ||
      Object.values(numeric).some(
        value => !Number.isFinite(value) || value < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid meal details.'
      });
    }

    const result = await getDB()
      .collection('Meal')
      .updateOne(
        {
          _id: new ObjectId(id),
          userId: getUserId(req)
        },
        {
          $set: {
            date,
            mealType,
            foodName: foodName.trim(),
            quantity: quantity.trim(),
            ...numeric,
            updatedAt: new Date()
          }
        }
      );

    if (!result.matchedCount) {
      return res.status(404).json({
        success: false,
        message: 'Meal not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Meal updated successfully.'
    });

  } catch (error) {
    next(error);
  }
};

// DELETE /api/diet/meals/:id
const deleteMeal = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid meal ID.'
      });
    }

    const result = await getDB()
      .collection('Meal')
      .deleteOne({
        _id: new ObjectId(id),
        userId: getUserId(req)
      });

    if (!result.deletedCount) {
      return res.status(404).json({
        success: false,
        message: 'Meal not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Meal deleted successfully.'
    });

  } catch (error) {
    next(error);
  }
};

// PUT /api/diet/goals
const saveGoals = async (req, res, next) => {
  try {
    const {
      date,
      calories,
      protein,
      carbs,
      fats
    } = req.body || {};

    const goals = {
      calories: Number(calories),
      protein: Number(protein),
      carbs: Number(carbs),
      fats: Number(fats)
    };

    if (
      !isValidDate(date) ||
      Object.values(goals).some(
        value => !Number.isFinite(value) || value <= 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid nutrition goals.'
      });
    }

    const userId = getUserId(req);
    const now = new Date();

    await getDB()
      .collection('NutritionLog')
      .updateOne(
        { userId, date },
        {
          $set: {
            goals,
            updatedAt: now
          },
          $setOnInsert: {
            userId,
            date,
            createdAt: now
          }
        },
        { upsert: true }
      );

    return res.status(200).json({
      success: true,
      message: 'Nutrition goals saved successfully.',
      data: { date, goals }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOverview,
  createMeal,
  updateMeal,
  deleteMeal,
  saveGoals
};