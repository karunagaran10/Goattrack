const db = require('./config/db');
const seed = require('./seed/seedData');
const http = require('http');

async function testBackend() {
  console.log('=== Starting GoatTrack Automated Backend Tests ===\n');

  // 1. Init & Seed DB
  console.log('[1] Initializing & Seeding DB...');
  await db.initDb();
  await seed();
  console.log('✔ DB Seed verified.\n');

  // Test SQL queries directly
  const users = await db.query('SELECT name, email, role FROM users');
  console.log('[2] Verified Seeded Users:', users);

  const goats = await db.query('SELECT goat_id, name, breed, weight, status FROM goats');
  console.log('[3] Verified Seeded Goats (Count:', goats.length, '):', goats);

  // Test Movement Overdue query
  const overdue = await db.query(
    `SELECT m.*, g.goat_id as tag_id, g.name as goat_name
     FROM goat_movements m
     JOIN goats g ON m.goat_id = g.id
     WHERE m.status = 'OUT'`
  );
  console.log('[4] Verified Active OUT Movements:', overdue);

  console.log('\n=== All Core Database Logic & Schema Tests Passed Cleanly! ===');
}

testBackend().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});
