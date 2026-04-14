require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const sampleUsers = [
  {
    name: 'Alice Johnson',
    email: 'alice@example.com',
    age: 28,
    hobbies: ['reading', 'hiking', 'photography'],
    bio: 'Passionate software engineer who loves open source and coffee.',
    userId: 'user-001',
  },
  {
    name: 'Bob Smith',
    email: 'bob@example.com',
    age: 35,
    hobbies: ['gaming', 'cooking'],
    bio: 'Full stack developer with a passion for clean code and design.',
    userId: 'user-002',
  },
  {
    name: 'Carol White',
    email: 'carol@example.com',
    age: 22,
    hobbies: ['painting', 'hiking', 'yoga'],
    bio: 'Creative designer exploring the intersection of art and technology.',
    userId: 'user-003',
  },
  {
    name: 'David Lee',
    email: 'david@example.com',
    age: 45,
    hobbies: ['reading', 'chess'],
    bio: 'Data scientist who enjoys machine learning and statistical analysis.',
    userId: 'user-004',
  },
  {
    name: 'Eva Martinez',
    email: 'eva@example.com',
    age: 31,
    hobbies: ['dancing', 'cooking', 'photography'],
    bio: 'Marketing professional who loves travel and digital storytelling.',
    userId: 'user-005',
  },
];

const runTests = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB\n');

  // Clear existing test data
  await User.deleteMany({});
  console.log('Cleared existing users\n');

  // Insert sample data
  await User.insertMany(sampleUsers);
  console.log('Inserted 5 sample users\n');

  const db = mongoose.connection.db;
  const collection = db.collection('users');

  // ─── TEST 1: Single field index on name ────────────────────────────────────
  console.log('═══════════════════════════════════════════════');
  console.log('TEST 1: Single Field Index — name');
  console.log('═══════════════════════════════════════════════');
  const nameExplain = await collection
    .find({ name: 'Alice Johnson' })
    .explain('executionStats');
  const nameStats = nameExplain.executionStats;
  console.log('  Keys Examined    :', nameStats.totalKeysExamined);
  console.log('  Docs Examined    :', nameStats.totalDocsExamined);
  console.log('  Docs Returned    :', nameStats.nReturned);
  console.log('  Execution Time   :', nameStats.executionTimeMillis, 'ms\n');

  // ─── TEST 2: Compound index on email + age ─────────────────────────────────
  console.log('═══════════════════════════════════════════════');
  console.log('TEST 2: Compound Index — email + age');
  console.log('═══════════════════════════════════════════════');
  const compoundExplain = await collection
    .find({ email: 'bob@example.com', age: { $gte: 30 } })
    .explain('executionStats');
  const compoundStats = compoundExplain.executionStats;
  console.log('  Keys Examined    :', compoundStats.totalKeysExamined);
  console.log('  Docs Examined    :', compoundStats.totalDocsExamined);
  console.log('  Docs Returned    :', compoundStats.nReturned);
  console.log('  Execution Time   :', compoundStats.executionTimeMillis, 'ms\n');

  // ─── TEST 3: Multikey index on hobbies ────────────────────────────────────
  console.log('═══════════════════════════════════════════════');
  console.log('TEST 3: Multikey Index — hobbies');
  console.log('═══════════════════════════════════════════════');
  const multikeyExplain = await collection
    .find({ hobbies: 'hiking' })
    .explain('executionStats');
  const multikeyStats = multikeyExplain.executionStats;
  console.log('  Keys Examined    :', multikeyStats.totalKeysExamined);
  console.log('  Docs Examined    :', multikeyStats.totalDocsExamined);
  console.log('  Docs Returned    :', multikeyStats.nReturned);
  console.log('  Execution Time   :', multikeyStats.executionTimeMillis, 'ms\n');

  // ─── TEST 4: Text index on bio ────────────────────────────────────────────
  console.log('═══════════════════════════════════════════════');
  console.log('TEST 4: Text Index — bio');
  console.log('═══════════════════════════════════════════════');
  const textExplain = await collection
    .find({ $text: { $search: 'developer' } })
    .explain('executionStats');
  const textStats = textExplain.executionStats;
  console.log('  Keys Examined    :', textStats.totalKeysExamined);
  console.log('  Docs Examined    :', textStats.totalDocsExamined);
  console.log('  Docs Returned    :', textStats.nReturned);
  console.log('  Execution Time   :', textStats.executionTimeMillis, 'ms\n');

  // ─── TEST 5: Hashed index on userId ──────────────────────────────────────
  console.log('═══════════════════════════════════════════════');
  console.log('TEST 5: Hashed Index — userId');
  console.log('═══════════════════════════════════════════════');
  const hashedExplain = await collection
    .find({ userId: 'user-003' })
    .explain('executionStats');
  const hashedStats = hashedExplain.executionStats;
  console.log('  Keys Examined    :', hashedStats.totalKeysExamined);
  console.log('  Docs Examined    :', hashedStats.totalDocsExamined);
  console.log('  Docs Returned    :', hashedStats.nReturned);
  console.log('  Execution Time   :', hashedStats.executionTimeMillis, 'ms\n');

  // ─── LIST ALL INDEXES ──────────────────────────────────────────────────────
  console.log('═══════════════════════════════════════════════');
  console.log('ALL INDEXES ON users COLLECTION');
  console.log('═══════════════════════════════════════════════');
  const indexes = await collection.indexes();
  indexes.forEach((idx, i) => {
    console.log(`  [${i + 1}] Name: ${idx.name}`);
    console.log(`      Key : ${JSON.stringify(idx.key)}`);
    if (idx.expireAfterSeconds) console.log(`      TTL : ${idx.expireAfterSeconds}s`);
    console.log();
  });

  await mongoose.disconnect();
  console.log('🔌 Disconnected from MongoDB');
};

runTests().catch(console.error);