
const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
  getRecords,
  getRecordDetails
} = require('../controllers/urDataController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getRecords);
router.get('/:collection/:id', getRecordDetails);

module.exports = router;
