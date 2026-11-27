// Reads test data from Redis. Each record is stored as a hash under
// "testdata:<dataset>:<key>", and "testdata:<dataset>" is a set of its keys
// (see scripts/seed-redis.js).
const { createClient } = require('redis');

class RedisDataSource {
  constructor(url) {
    this.url = url;
    this.client = null;
  }

  async connection() {
    if (!this.client) {
      this.client = createClient({ url: this.url });
      this.client.on('error', () => {}); // surfaced through the awaited calls instead
      await this.client.connect();
    }
    return this.client;
  }

  async getAll(dataset) {
    const client = await this.connection();
    const keys = (await client.sMembers(`testdata:${dataset}`)).sort();
    if (!keys.length) throw new Error(`No Redis test data for dataset "${dataset}". Run "npm run data:redis".`);
    return Promise.all(keys.map(async (k) => ({ key: k, ...(await client.hGetAll(`testdata:${dataset}:${k}`)) })));
  }

  async close() {
    if (this.client) await this.client.quit();
    this.client = null;
  }
}

module.exports = RedisDataSource;
