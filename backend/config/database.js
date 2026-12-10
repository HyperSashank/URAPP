
const { MongoClient } = require('mongodb');

let client;
let db;

async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI;
    const dbName = process.env.DB_NAME || 'URAPP';

    if (!uri) {
      throw new Error('MONGODB_URI is missing in .env');
    }

    client = new MongoClient(uri);

    await client.connect();

    db = client.db(dbName);

    console.log('MongoDB connected successfully');
    console.log(`Database: ${dbName}`);

    await initializeIndexes();

    return db;

  } catch (error) {
    console.error('Database connection failed:', error.message);

    if (client) {
      await client.close().catch(() => {});
      client = null;
      db = null;
    }

    throw error;
  }
}

async function initializeIndexes() {

  // Users
  await db.collection('Users').createIndex(
    { username: 1 },
    { unique: true }
  );

  await db.collection('Users').createIndex(
    { email: 1 },
    { unique: true }
  );

  // Daily balances
  await db.collection('DailyBalance').createIndex(
    { userId: 1, date: 1 },
    { unique: true }
  );

  // Expenses
  await db.collection('Expense').createIndex({
    userId: 1,
    date: -1
  });

  // Monthly starting balances
  await db.collection('MonthlyBalance').createIndex(
    { userId: 1, month: 1 },
    { unique: true }
  );

  // Finance transactions
  await db.collection('FinanceTransaction').createIndex({
    userId: 1,
    date: -1,
    createdAt: -1
  });

  await db.collection('FinanceTransaction').createIndex({
    userId: 1,
    type: 1,
    date: -1
  });

  // Journal entries
  await db.collection('JournalEntry').createIndex(
    { userId: 1, date: 1 },
    {
      unique: true,
      name: 'unique_daily_journal_entry'
    }
  );

  await db.collection('JournalEntry').createIndex({
    userId: 1,
    date: -1
  });

  // Meals
  await db.collection('Meal').createIndex({
    userId: 1,
    date: -1
  });

  // Nutrition
  await db.collection('NutritionLog').createIndex(
    { userId: 1, date: 1 },
    { unique: true }
  );

  // Workouts
  await db.collection('Workout').createIndex({
    userId: 1,
    date: -1
  });

  // Personal records
  await db.collection('PersonalRecord').createIndex({
    userId: 1,
    exercise: 1
  });

  // Content
  await db.collection('ContentPost').createIndex({
    userId: 1,
    createdAt: -1
  });

  // Questionnaire
  await db.collection('Questionnaire').createIndex({
    userId: 1,
    createdAt: -1
  });

  // Password reset OTPs
  // Existing MongoDB index name: expiresAt_1
  await db.collection('PasswordResetOTPs').createIndex(
    { expiresAt: 1 },
    {
      expireAfterSeconds: 0,
      name: 'expiresAt_1'
    }
  );

  // Signup verification OTPs
  // Existing MongoDB index name: signup_otp_expiry
  await db.collection('SignupVerificationOTPs').createIndex(
    { expiresAt: 1 },
    {
      expireAfterSeconds: 0,
      name: 'signup_otp_expiry'
    }
  );

  console.log('MongoDB indexes initialized');
}

function getDB() {
  if (!db) {
    throw new Error('Database not connected');
  }

  return db;
}

async function closeDB() {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}

module.exports = {
  connectDB,
  getDB,
  closeDB
};
