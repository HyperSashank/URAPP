
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');

function createModel(collectionName) {
  function collection() {
    return getDB().collection(collectionName);
  }

  function toObjectId(id) {
    if (!ObjectId.isValid(id)) {
      throw new Error('Invalid MongoDB ID');
    }

    return new ObjectId(id);
  }

  return {
    collection,

    async create(data) {
      const now = new Date();

      const document = {
        ...data,
        createdAt: now,
        updatedAt: now
      };

      const result = await collection().insertOne(document);

      return {
        ...document,
        _id: result.insertedId
      };
    },

    async findById(id) {
      return collection().findOne({
        _id: toObjectId(id)
      });
    },

    async findByUser(userId, filter = {}) {
      return collection()
        .find({
          userId: toObjectId(userId),
          ...filter
        })
        .sort({ date: -1, createdAt: -1 })
        .toArray();
    },

    async findOneByUser(userId, filter = {}) {
      return collection().findOne({
        userId: toObjectId(userId),
        ...filter
      });
    },

    async updateById(id, userId, updates) {
      const result = await collection().updateOne(
        {
          _id: toObjectId(id),
          userId: toObjectId(userId)
        },
        {
          $set: {
            ...updates,
            updatedAt: new Date()
          }
        }
      );

      return result;
    },

    async deleteById(id, userId) {
      return collection().deleteOne({
        _id: toObjectId(id),
        userId: toObjectId(userId)
      });
    },

    async countByUser(userId, filter = {}) {
      return collection().countDocuments({
        userId: toObjectId(userId),
        ...filter
      });
    }
  };
}

module.exports = createModel;
