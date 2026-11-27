// Recreates the application database from app/db/schema.sql. Used before a
// run (npm run db:reset), in CI, and by the @resetdb hook for isolation.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const config = require('../src/config/config');

async function resetDatabase() {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'app', 'db', 'schema.sql'), 'utf8')
    .replace(/nexabank_st/g, config.db.database);
  const { database, ...serverConfig } = config.db;
  const conn = await mysql.createConnection({ ...serverConfig, multipleStatements: true });
  try {
    await conn.query(sql);
  } finally {
    await conn.end();
  }
}

if (require.main === module) {
  resetDatabase()
    .then(() => console.log(`Database "${config.db.database}" reset from schema.sql`))
    .catch((err) => { console.error(err.message); process.exit(1); });
}

module.exports = { resetDatabase };
