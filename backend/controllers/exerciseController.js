
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const Workout = require('../models/Workout');
const PersonalRecord = require('../models/PersonalRecord');

const MUSCLE_GROUPS = [
  'Chest',
  'Back',
  'Shoulders',
  'Legs',
  'Arms',
  'Abs',
  'Cardio',
  'Full Body',
  'Other'
];

const isValidDate = (date) => {
  if (
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date;
};

const getUserId = (req) => new ObjectId(req.user.id);

const validateExercises = (exercises) => {
  if (!Array.isArray(exercises) || exercises.length === 0) {
    return false;
  }

  return exercises.every((exercise) => {
    if (
      typeof exercise.exerciseName !== 'string' ||
      !exercise.exerciseName.trim()
    ) {
      return false;
    }

    const sets = Number(exercise.sets);
    const reps = Number(exercise.reps);
    const weight = Number(exercise.weight);

    return (
      Number.isInteger(sets) &&
      sets > 0 &&
      Number.isInteger(reps) &&
      reps > 0 &&
      Number.isFinite(weight) &&
      weight >= 0 &&
      (
        exercise.notes === undefined ||
        typeof exercise.notes === 'string'
      )
    );
  });
};

const normalizeExercises = (exercises) => {
  return exercises.map((exercise) => ({
    exerciseName: exercise.exerciseName.trim(),
    sets: Number(exercise.sets),
    reps: Number(exercise.reps),
    weight: Number(exercise.weight),
    notes: (exercise.notes || '').trim()
  }));
};

const calculateWorkoutTotals = (workouts) => {
  return workouts.reduce((totals, workout) => {
    totals.workouts += 1;

    (workout.exercises || []).forEach((exercise) => {
      totals.totalExercises += 1;

      totals.totalVolume +=
        Number(exercise.sets) *
        Number(exercise.reps) *
        Number(exercise.weight);
    });

    return totals;
  }, {
    workouts: 0,
    totalExercises: 0,
    totalVolume: 0
  });
};

// Recalculate personal records for the supplied exercise names.
// This keeps records accurate after workout updates and deletions.
const refreshPersonalRecords = async (userId, exerciseNames) => {
  const db = getDB();

  const uniqueNames = [
    ...new Set(
      exerciseNames
        .filter(Boolean)
        .map(name => name.trim())
        .filter(Boolean)
    )
  ];

  if (!uniqueNames.length) return;

  const normalizedNames = uniqueNames.map(name =>
    name.toLowerCase()
  );

  const workouts = await Workout.collection()
    .find({ userId })
    .sort({ date: -1, createdAt: -1 })
    .toArray();

  const exerciseData = new Map();

  workouts.forEach((workout) => {
    (workout.exercises || []).forEach((exercise) => {
      const key = exercise.exerciseName.trim().toLowerCase();

      if (!normalizedNames.includes(key)) return;

      if (!exerciseData.has(key)) {
        exerciseData.set(key, {
          exercise: exercise.exerciseName.trim(),
          maxWeight: 0,
          maxReps: 0,
          maxWeightDate: workout.date,
          maxRepsDate: workout.date
        });
      }

      const record = exerciseData.get(key);
      const weight = Number(exercise.weight) || 0;
      const reps = Number(exercise.reps) || 0;

      if (weight > record.maxWeight) {
        record.maxWeight = weight;
        record.maxWeightDate = workout.date;
      }

      if (reps > record.maxReps) {
        record.maxReps = reps;
        record.maxRepsDate = workout.date;
      }
    });
  });

  const recordsCollection = PersonalRecord.collection();

  for (const name of uniqueNames) {
    const key = name.toLowerCase();
    const record = exerciseData.get(key);

    if (!record) {
      await recordsCollection.deleteOne({
        userId,
        exerciseKey: key
      });

      continue;
    }

    const now = new Date();

    await recordsCollection.updateOne(
      {
        userId,
        exerciseKey: key
      },
      {
        $set: {
          exercise: record.exercise,
          exerciseKey: key,
          maxWeight: record.maxWeight,
          maxReps: record.maxReps,
          maxWeightDate: record.maxWeightDate,
          maxRepsDate: record.maxRepsDate,
          updatedAt: now
        },
        $setOnInsert: {
          userId,
          createdAt: now
        }
      },
      { upsert: true }
    );
  }
};

// GET /api/exercise/overview?date=YYYY-MM-DD
const getOverview = async (req, res, next) => {
  try {
    const { date } = req.query;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: 'A valid date is required.'
      });
    }

    const userId = getUserId(req);
    const db = getDB();

    const [workouts, records] = await Promise.all([
      Workout.getByDate(req.user.id, date),

      PersonalRecord.collection()
        .find({ userId })
        .sort({ exercise: 1 })
        .toArray()
    ]);

    const totals = calculateWorkoutTotals(workouts);

    return res.status(200).json({
      success: true,
      data: {
        date,
        workouts: workouts.map(workout => ({
          ...workout,
          _id: workout._id.toString()
        })),
        totals,
        personalRecords: records.map(record => ({
          ...record,
          _id: record._id.toString()
        }))
      }
    });

  } catch (error) {
    next(error);
  }
};

// GET /api/exercise/history
const getHistory = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const requestedLimit = Number(req.query.limit) || 30;
    const limit = Math.min(Math.max(requestedLimit, 1), 100);

    const workouts = await Workout.collection()
      .find({ userId })
      .sort({ date: -1, createdAt: -1 })
      .limit(limit)
      .toArray();

    return res.status(200).json({
      success: true,
      data: workouts.map(workout => ({
        ...workout,
        _id: workout._id.toString()
      }))
    });

  } catch (error) {
    next(error);
  }
};

// GET /api/exercise/records
const getPersonalRecords = async (req, res, next) => {
  try {
    const records = await PersonalRecord.collection()
      .find({ userId: getUserId(req) })
      .sort({ exercise: 1 })
      .toArray();

    return res.status(200).json({
      success: true,
      data: records.map(record => ({
        ...record,
        _id: record._id.toString()
      }))
    });

  } catch (error) {
    next(error);
  }
};

// POST /api/exercise/workouts
const createWorkout = async (req, res, next) => {
  try {
    const {
      date,
      muscleGroup,
      exercises,
      notes
    } = req.body || {};

    if (
      !isValidDate(date) ||
      !MUSCLE_GROUPS.includes(muscleGroup) ||
      !validateExercises(exercises) ||
      (
        notes !== undefined &&
        typeof notes !== 'string'
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid workout details.'
      });
    }

    const userId = getUserId(req);
    const now = new Date();

    const document = {
      userId,
      date,
      muscleGroup,
      exercises: normalizeExercises(exercises),
      notes: (notes || '').trim(),
      createdAt: now,
      updatedAt: now
    };

    const result = await Workout.collection().insertOne(document);

    await refreshPersonalRecords(
      userId,
      document.exercises.map(item => item.exerciseName)
    );

    return res.status(201).json({
      success: true,
      message: 'Workout saved successfully.',
      data: {
        ...document,
        _id: result.insertedId.toString()
      }
    });

  } catch (error) {
    next(error);
  }
};

// PUT /api/exercise/workouts/:id
const updateWorkout = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid workout ID.'
      });
    }

    const {
      date,
      muscleGroup,
      exercises,
      notes
    } = req.body || {};

    if (
      !isValidDate(date) ||
      !MUSCLE_GROUPS.includes(muscleGroup) ||
      !validateExercises(exercises) ||
      (
        notes !== undefined &&
        typeof notes !== 'string'
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid workout details.'
      });
    }

    const userId = getUserId(req);
    const workoutCollection = Workout.collection();

    const existingWorkout = await workoutCollection.findOne({
      _id: new ObjectId(id),
      userId
    });

    if (!existingWorkout) {
      return res.status(404).json({
        success: false,
        message: 'Workout not found.'
      });
    }

    const normalizedExercises = normalizeExercises(exercises);

    const oldNames = (existingWorkout.exercises || [])
      .map(item => item.exerciseName);

    const newNames = normalizedExercises
      .map(item => item.exerciseName);

    await workoutCollection.updateOne(
      {
        _id: new ObjectId(id),
        userId
      },
      {
        $set: {
          date,
          muscleGroup,
          exercises: normalizedExercises,
          notes: (notes || '').trim(),
          updatedAt: new Date()
        }
      }
    );

    await refreshPersonalRecords(
      userId,
      [...oldNames, ...newNames]
    );

    return res.status(200).json({
      success: true,
      message: 'Workout updated successfully.'
    });

  } catch (error) {
    next(error);
  }
};

// DELETE /api/exercise/workouts/:id
const deleteWorkout = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid workout ID.'
      });
    }

    const userId = getUserId(req);
    const workoutCollection = Workout.collection();

    const existingWorkout = await workoutCollection.findOne({
      _id: new ObjectId(id),
      userId
    });

    if (!existingWorkout) {
      return res.status(404).json({
        success: false,
        message: 'Workout not found.'
      });
    }

    await workoutCollection.deleteOne({
      _id: new ObjectId(id),
      userId
    });

    await refreshPersonalRecords(
      userId,
      (existingWorkout.exercises || [])
        .map(item => item.exerciseName)
    );

    return res.status(200).json({
      success: true,
      message: 'Workout deleted successfully.'
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOverview,
  getHistory,
  getPersonalRecords,
  createWorkout,
  updateWorkout,
  deleteWorkout
};
