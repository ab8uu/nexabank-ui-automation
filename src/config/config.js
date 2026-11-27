// Central configuration. Every value can be overridden via environment
// variables (or a local .env file) so the same suite runs locally and in CI.
require('dotenv').config({ quiet: true });

const bool = (v, def) => (v === undefined || v === '' ? def : /^(1|true|yes)$/i.test(v));

module.exports = {
  baseUrl: process.env.BASE_URL || 'http://127.0.0.1:8080',
  browser: (process.env.BROWSER || 'chromium').toLowerCase(), // chromium | firefox | webkit
  headless: bool(process.env.HEADLESS, true),
  slowMo: Number(process.env.SLOW_MO || 0),
  defaultTimeout: Number(process.env.DEFAULT_TIMEOUT || 10000),
  viewport: {
    width: Number(process.env.VIEWPORT_WIDTH || 1280),
    height: Number(process.env.VIEWPORT_HEIGHT || 800),
  },
  device: process.env.DEVICE || '', // e.g. "iPhone 13" or "Pixel 7" for mobile emulation
  screenshotOnPass: bool(process.env.SCREENSHOT_ON_PASS, false),
  video: bool(process.env.RECORD_VIDEO, false),
  trace: bool(process.env.RECORD_TRACE, false),

  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || 'root',
    database: process.env.DB_NAME || 'nexabank_st',
  },
  redisUrl: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  excelFile: process.env.EXCEL_FILE || 'test-data/test-data.xlsx',
  jsonFile: process.env.JSON_FILE || 'test-data/test-data.json',
};
