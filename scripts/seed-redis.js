// Loads test data into Redis from test-data/redis-seed.json.
// Layout: set "testdata:<dataset>" holds record keys; hash
// "testdata:<dataset>:<key>" holds the record's fields.
const fs = require('fs');
const path = require('path');
const { createClient } = require('redis');
const config = require('../src/config/config');

async function seedRedis() {
  const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test-data', 'redis-seed.json'), 'utf8'));
  const client = createClient({ url: config.redisUrl });
  await client.connect();
  try {
    for (const [dataset, records] of Object.entries(seed)) {
      const existing = await client.sMembers(`testdata:${dataset}`);
      for (const k of existing) await client.del(`testdata:${dataset}:${k}`);
      await client.del(`testdata:${dataset}`);
      for (const { key, ...fields } of records) {
        await client.hSet(`testdata:${dataset}:${key}`, Object.fromEntries(Object.entries(fields).map(([f, v]) => [f, String(v)])));
        await client.sAdd(`testdata:${dataset}`, key);
      }
      console.log(`Redis: seeded ${records.length} records into "${dataset}"`);
    }
  } finally {
    await client.quit();
  }
}

if (require.main === module) {
  seedRedis().catch((err) => { console.error(err.message); process.exit(1); });
}

module.exports = { seedRedis };
