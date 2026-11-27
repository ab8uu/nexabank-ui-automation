// Single entry point for test data. Steps ask for data by source + dataset +
// key; DataManager picks the right adapter, caches datasets for the run, and
// lets feature files stay source-agnostic (Strategy pattern).
const config = require('../config/config');
const ExcelDataSource = require('./sources/ExcelDataSource');
const DatabaseDataSource = require('./sources/DatabaseDataSource');
const RedisDataSource = require('./sources/RedisDataSource');
const JsonDataSource = require('./sources/JsonDataSource');

const FACTORIES = {
  excel: () => new ExcelDataSource(config.excelFile),
  db: () => new DatabaseDataSource(config.db),
  database: () => new DatabaseDataSource(config.db),
  redis: () => new RedisDataSource(config.redisUrl),
  json: () => new JsonDataSource(config.jsonFile),
};

class DataManager {
  constructor() {
    this.sources = {};
    this.cache = new Map();
  }

  source(name) {
    const key = name.toLowerCase();
    if (!FACTORIES[key]) throw new Error(`Unknown data source "${name}". Use: ${Object.keys(FACTORIES).join(', ')}`);
    const canonical = key === 'database' ? 'db' : key;
    if (!this.sources[canonical]) this.sources[canonical] = FACTORIES[key]();
    return this.sources[canonical];
  }

  async getAll(sourceName, dataset) {
    const cacheKey = `${sourceName.toLowerCase()}:${dataset}`;
    if (!this.cache.has(cacheKey)) this.cache.set(cacheKey, await this.source(sourceName).getAll(dataset));
    return this.cache.get(cacheKey);
  }

  /** Find one record whose `key` (or `case_name`) column equals `key`. */
  async get(sourceName, dataset, key) {
    const rows = await this.getAll(sourceName, dataset);
    const row = rows.find((r) => r.key === key || r.case_name === key);
    if (!row) throw new Error(`No record "${key}" in ${sourceName}:${dataset}`);
    return row;
  }

  /** Raw SQL against the application DB (for UI-vs-DB assertions). */
  async query(sql, params) {
    return this.source('db').query(sql, params);
  }

  async closeAll() {
    await Promise.all(Object.values(this.sources).map((s) => s.close()));
    this.sources = {};
  }
}

module.exports = new DataManager();
