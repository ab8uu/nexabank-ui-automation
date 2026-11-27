// Launches the browser selected in config. Supporting another browser means
// adding it here only -- no step or page code changes.
const { chromium, firefox, webkit } = require('@playwright/test');
const config = require('../config/config');

const ENGINES = { chromium, firefox, webkit };

async function launchBrowser(name = config.browser) {
  const engine = ENGINES[name];
  if (!engine) {
    throw new Error(`Unsupported BROWSER "${name}". Use one of: ${Object.keys(ENGINES).join(', ')}`);
  }
  return engine.launch({ headless: config.headless, slowMo: config.slowMo });
}

async function newContext(browser) {
  return browser.newContext({ baseURL: config.baseUrl, viewport: config.viewport });
}

module.exports = { launchBrowser, newContext };
