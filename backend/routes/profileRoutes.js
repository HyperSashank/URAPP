
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
  getProfile,
  updateProfile,
  changePassword
} = require('../controllers/profileController');

router.use(authMiddleware);

router.get('/', getProfile);
router.put('/', updateProfile);
router.put('/change-password', changePassword);

module.exports = router;
