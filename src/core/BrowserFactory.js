// Creates browsers/contexts for any engine Playwright supports. Adding a new
// browser or device means changing config only -- no step or page code changes.
const { chromium, firefox, webkit, devices } = require('@playwright/test');
const config = require('../config/config');

// "chrome", "edge" and "moz-firefox" drive the browsers installed on the machine
// (moz-firefox = stock Firefox over WebDriver BiDi) instead of Playwright's builds.
const ENGINES = { chromium, chrome: chromium, edge: chromium, firefox, 'moz-firefox': firefox, webkit, safari: webkit };
const CHANNELS = { chrome: 'chrome', edge: 'msedge', 'moz-firefox': 'moz-firefox' };

async function launchBrowser(name = config.browser) {
  const engine = ENGINES[name];
  if (!engine) {
    throw new Error(`Unsupported BROWSER "${name}". Use one of: ${Object.keys(ENGINES).join(', ')}`);
  }
  return engine.launch({ headless: config.headless, slowMo: config.slowMo, channel: CHANNELS[name] });
}

/** Playwright device descriptor, adjusted for engines that can't emulate everything. */
function deviceOptions(deviceName, browserName) {
  const descriptor = devices[deviceName];
  if (!descriptor) throw new Error(`Unknown device "${deviceName}" (see Playwright's device list)`);
  const options = { ...descriptor };
  // Firefox has no mobile emulation mode; it still gets the viewport, user agent and scale.
  if (ENGINES[browserName] === firefox) delete options.isMobile;
  return options;
}

/**
 * @param browser    launched browser
 * @param videoDir   where to record videos (when RECORD_VIDEO=true)
 * @param deviceName optional per-scenario device; falls back to the DEVICE setting
 */
async function newContext(browser, videoDir, deviceName = config.device) {
  return browser.newContext({
    baseURL: config.baseUrl,
    ...(deviceName ? deviceOptions(deviceName, config.browser) : { viewport: config.viewport }),
    ...(config.video && videoDir ? { recordVideo: { dir: videoDir } } : {}),
  });
}

module.exports = { launchBrowser, newContext };
