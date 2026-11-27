// Reads test data from a MySQL table (dataset = table name), and exposes raw
// queries so steps can verify the UI against the application's real database.
const mysql = require('mysql2/promise');

const SAFE_IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

class DatabaseDataSource {
  constructor(dbConfig) {
    this.dbConfig = dbConfig;
    this.pool = null;
  }

  connection() {
    if (!this.pool) this.pool = mysql.createPool({ ...this.dbConfig, connectionLimit: 3 });
    return this.pool;
  }

  async getAll(dataset) {
    if (!SAFE_IDENTIFIER.test(dataset)) throw new Error(`Invalid table name "${dataset}"`);
    const [rows] = await this.connection().query(`SELECT * FROM \`${dataset}\``);
    return rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v === null ? '' : String(v)])));
  }

  async query(sql, params = []) {
    const [rows] = await this.connection().execute(sql, params);
    return rows;
  }

  async close() {
    if (this.pool) await this.pool.end();
    this.pool = null;
  }
}

module.exports = DatabaseDataSource;
