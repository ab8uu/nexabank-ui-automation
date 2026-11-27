// Creates browsers/contexts for any engine Playwright supports. Adding a new
// browser or device means changing config only -- no step or page code changes.
const { chromium, firefox, webkit, devices } = require('@playwright/test');
const config = require('../config/config');

const ENGINES = { chromium, chrome: chromium, edge: chromium, firefox, webkit, safari: webkit };
const CHANNELS = { chrome: 'chrome', edge: 'msedge' };

async function launchBrowser(name = config.browser) {
  const engine = ENGINES[name];
  if (!engine) {
    throw new Error(`Unsupported BROWSER "${name}". Use one of: ${Object.keys(ENGINES).join(', ')}`);
  }
  return engine.launch({ headless: config.headless, slowMo: config.slowMo, channel: CHANNELS[name] });
}

async function newContext(browser, videoDir) {
  const deviceOptions = config.device ? devices[config.device] : null;
  if (config.device && !deviceOptions) throw new Error(`Unknown DEVICE "${config.device}"`);
  return browser.newContext({
    baseURL: config.baseUrl,
    ...(deviceOptions || { viewport: config.viewport }),
    ...(config.video && videoDir ? { recordVideo: { dir: videoDir } } : {}),
  });
}

module.exports = { launchBrowser, newContext };
