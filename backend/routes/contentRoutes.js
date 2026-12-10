
const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

const {
  getOverview,
  createContent,
  updateContent,
  deleteContent
} = require('../controllers/contentController');

const router = express.Router();

// All content routes require authentication
router.use(authMiddleware);

// Get all content posts and overview statistics
router.get('/overview', getOverview);

// Create a new content post
router.post('/', createContent);

// Update an existing content post
router.put('/:id', updateContent);

// Delete a content post
router.delete('/:id', deleteContent);

module.exports = router;
