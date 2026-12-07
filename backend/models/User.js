
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');

const COLLECTION = 'Users';

function collection() {
  return getDB().collection(COLLECTION);
}

const User = {
  async create(data) {
    const now = new Date();

    const document = {
      fullName: data.fullName.trim(),
      username: data.username.trim().toLowerCase(),
      email: data.email.trim().toLowerCase(),
      password: data.password,
      photo: '',
      isActive: true,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: null,
      loginCount: 0,
      loginHistory: []
    };

    const result = await collection().insertOne(document);

    return {
      ...document,
      _id: result.insertedId
    };
  },

  async findById(id) {
    if (!ObjectId.isValid(id)) return null;

    return collection().findOne({
      _id: new ObjectId(id)
    });
  },

  async findByEmail(email) {
    return collection().findOne({
      email: email.trim().toLowerCase()
    });
  },

  async findByUsername(username) {
    return collection().findOne({
      username: username.trim().toLowerCase()
    });
  },

  async findByIdentifier(identifier) {
    const value = identifier.trim().toLowerCase();

    return collection().findOne({
      $or: [
        { username: value },
        { email: value }
      ]
    });
  },

  async updateLastLogin(userId, userAgent) {
    return collection().updateOne(
      {
        _id: new ObjectId(userId)
      },
      {
        $set: {
          lastLoginAt: new Date(),
          updatedAt: new Date()
        },
        $inc: {
          loginCount: 1
        },
        $push: {
          loginHistory: {
            $each: [{
              loginAt: new Date(),
              userAgent: userAgent || 'Unknown'
            }],
            $slice: -10
          }
        }
      }
    );
  },

  async updateProfile(userId, updates) {
    const allowedFields = [
      'fullName',
      'photo'
    ];

    const safeUpdates = {};

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        safeUpdates[field] = updates[field];
      }
    }

    safeUpdates.updatedAt = new Date();

    return collection().updateOne(
      { _id: new ObjectId(userId) },
      { $set: safeUpdates }
    );
  },

  async updatePassword(userId, hashedPassword) {
    return collection().updateOne(
      { _id: new ObjectId(userId) },
      {
        $set: {
          password: hashedPassword,
          updatedAt: new Date()
        }
      }
    );
  }
};

module.exports = User;
