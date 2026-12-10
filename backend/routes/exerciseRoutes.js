
const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
  getOverview,
  getHistory,
  getPersonalRecords,
  createWorkout,
  updateWorkout,
  deleteWorkout
} = require('../controllers/exerciseController');

const router = express.Router();

router.use(authMiddleware);

router.get('/overview', getOverview);
router.get('/history', getHistory);
router.get('/records', getPersonalRecords);

router.post('/workouts', createWorkout);
router.put('/workouts/:id', updateWorkout);
router.delete('/workouts/:id', deleteWorkout);

module.exports = router;
