
const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
  getEntryByDate,
  getAllEntries,
  saveEntry,
  deleteEntry
} = require('../controllers/logController');

const router = express.Router();

router.use(authMiddleware);

router.get('/entries', getAllEntries);
router.get('/:date', getEntryByDate);
router.put('/:date', saveEntry);
router.delete('/:date', deleteEntry);

module.exports = router;
