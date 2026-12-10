
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');

const PAGE_SIZE_DEFAULT = 10;
const MAX_PAGE_SIZE = 100;

const COLLECTIONS = {
  finance: ['FinanceTransaction', 'Expense'],
  diet: ['Meal'],
  exercise: ['Workout'],
  content: ['ContentPost'],
  logs: ['JournalEntry']
};

const getUserId = (req) => new ObjectId(req.user.id);

const getRecordDate = (record) =>
  record.date ||
  record.plannedDate ||
  record.createdAt ||
  record.updatedAt ||
  null;

const serializeRecord = (record, category, collection) => ({
  ...record,
  _id: String(record._id),
  category,
  sourceCollection: collection,
  recordDate: getRecordDate(record)
});

// GET /api/ur-data?category=all&page=1&limit=10&search=
const getRecords = async (req, res, next) => {
  try {
    const db = getDB();
    const userId = getUserId(req);

    const category = String(req.query.category || 'all').toLowerCase();
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || PAGE_SIZE_DEFAULT, 1),
      MAX_PAGE_SIZE
    );

    const search = String(req.query.search || '').trim();

    const selectedCategories =
      category === 'all'
        ? Object.keys(COLLECTIONS)
        : COLLECTIONS[category]
          ? [category]
          : null;

    if (!selectedCategories) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category.'
      });
    }

    const query = { userId };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { foodName: { $regex: search, $options: 'i' } },
        { exerciseName: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } }
      ];
    }

    const results = await Promise.all(
      selectedCategories.flatMap((selectedCategory) =>
        COLLECTIONS[selectedCategory].map(async (collectionName) => {
          const records = await db.collection(collectionName)
            .find(query)
            .toArray();

          return records.map((record) =>
            serializeRecord(record, selectedCategory, collectionName)
          );
        })
      )
    );

    const allRecords = results
      .flat()
      .sort((a, b) => {
        const dateA = new Date(a.recordDate || 0).getTime();
        const dateB = new Date(b.recordDate || 0).getTime();
        return dateB - dateA;
      });

    const total = allRecords.length;
    const totalPages = Math.ceil(total / limit);

    const records = allRecords.slice(
      (page - 1) * limit,
      page * limit
    );

    return res.status(200).json({
      success: true,
      data: {
        records,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/ur-data/:collection/:id
const getRecordDetails = async (req, res, next) => {
  try {
    const { collection, id } = req.params;

    const category = Object.keys(COLLECTIONS).find((key) =>
      COLLECTIONS[key].includes(collection)
    );

    if (!category || !ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid record reference.'
      });
    }

    const record = await getDB().collection(collection).findOne({
      _id: new ObjectId(id),
      userId: getUserId(req)
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: serializeRecord(record, category, collection)
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecords,
  getRecordDetails
};
