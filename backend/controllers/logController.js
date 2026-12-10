
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const JournalEntry = require('../models/JournalEntry');

const getUserId = (req) => new ObjectId(req.user.id);

const isValidDate = (date) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date;
};

const serializeEntry = (entry) => {
  if (!entry) return null;

  return {
    ...entry,
    _id: entry._id.toString(),
    userId: entry.userId.toString()
  };
};

// GET /api/log/:date
const getEntryByDate = async (req, res) => {
  try {
    const { date } = req.params;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Use YYYY-MM-DD.'
      });
    }

    const entry = await JournalEntry.getByDate(
      getUserId(req),
      date
    );

    return res.status(200).json({
      success: true,
      data: serializeEntry(entry)
    });
  } catch (error) {
    console.error('Get journal entry error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch journal entry.'
    });
  }
};

// GET /api/log/entries
const getAllEntries = async (req, res) => {
  try {
    const entries = await JournalEntry.getAllByUser(
      getUserId(req)
    );

    entries.sort((a, b) => b.date.localeCompare(a.date));

    return res.status(200).json({
      success: true,
      data: entries.map(serializeEntry)
    });
  } catch (error) {
    console.error('Get journal entries error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch journal entries.'
    });
  }
};

// PUT /api/log/:date
// Creates the entry if it does not exist, otherwise updates it.
const saveEntry = async (req, res) => {
  try {
    const { date } = req.params;
    const { message } = req.body;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Use YYYY-MM-DD.'
      });
    }

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please write a message before saving.'
      });
    }

    if (message.length > 20000) {
      return res.status(400).json({
        success: false,
        message: 'Message cannot exceed 20,000 characters.'
      });
    }

    const userId = getUserId(req);
    const db = getDB();
    const now = new Date();

    await db.collection('JournalEntry').updateOne(
      { userId, date },
      {
        $set: {
          message: message,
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

    const savedEntry = await JournalEntry.getByDate(userId, date);

    return res.status(200).json({
      success: true,
      message: 'Journal entry saved successfully.',
      data: serializeEntry(savedEntry)
    });
  } catch (error) {
    console.error('Save journal entry error:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An entry already exists for this date. Please try saving again.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to save journal entry.'
    });
  }
};

// DELETE /api/log/:date
const deleteEntry = async (req, res) => {
  try {
    const { date } = req.params;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format.'
      });
    }

    const result = await getDB()
      .collection('JournalEntry')
      .deleteOne({
        userId: getUserId(req),
        date
      });

    if (!result.deletedCount) {
      return res.status(404).json({
        success: false,
        message: 'Journal entry not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Journal entry deleted successfully.'
    });
  } catch (error) {
    console.error('Delete journal entry error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to delete journal entry.'
    });
  }
};

module.exports = {
  getEntryByDate,
  getAllEntries,
  saveEntry,
  deleteEntry
};
