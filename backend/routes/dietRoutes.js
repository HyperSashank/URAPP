const express = require('express');

const authMiddleware = require('../middleware/authMiddleware');

const {
  getOverview,
  createMeal,
  updateMeal,
  deleteMeal,
  saveGoals
} = require('../controllers/dietController');

const router = express.Router();

router.use(authMiddleware);

router.get('/overview', getOverview);

router.post('/meals', createMeal);

router.put('/meals/:id', updateMeal);

router.delete('/meals/:id', deleteMeal);

router.put('/goals', saveGoals);

module.exports = router;