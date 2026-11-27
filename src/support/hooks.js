// Lifecycle hooks: one browser per run (fast), a fresh context per scenario
// (isolated cookies/storage), evidence attached to the report on failure.
const fs = require('fs');
const path = require('path');
const { BeforeAll, AfterAll, Before, After, AfterStep, Status } = require('@cucumber/cucumber');
const { launchBrowser, newContext } = require('../core/BrowserFactory');
const PageManager = require('../pages/PageManager');
const dataManager = require('../data/DataManager');
const config = require('../config/config');
const { resetDatabase } = require('../../scripts/reset-db');

let browser;

BeforeAll(async function () {
  browser = await launchBrowser();
  writeAllureEnvironment(browser.version());
});

AfterAll(async function () {
  if (browser) await browser.close();
  await dataManager.closeAll();
});

// Scenarios tagged @resetdb change persistent state (balances, users,
// messages); they start from the seed so they're independent and repeatable.
Before({ tags: '@resetdb' }, async function () {
  await resetDatabase();
});

// A scenario can pick its own device with a tag like @device:Pixel_7
// (underscores stand for spaces in the Playwright device name).
function deviceFromTags(scenario) {
  const tag = scenario.pickle.tags.map((t) => t.name).find((n) => n.startsWith('@device:'));
  return tag ? tag.slice('@device:'.length).replace(/_/g, ' ') : config.device;
}

Before(async function (scenario) {
  this.device = deviceFromTags(scenario);
  this.context = await newContext(browser, 'reports/videos', this.device);
  if (config.trace) await this.context.tracing.start({ screenshots: true, snapshots: true });
  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(config.defaultTimeout);
  this.pages = new PageManager(this.page);
  this.consoleErrors = [];
  this.dialogs = [];
  this.page.on('console', (msg) => msg.type() === 'error' && this.consoleErrors.push(msg.text()));
  // Any alert/confirm is recorded (an unexpected one would indicate injected script).
  this.page.on('dialog', async (dialog) => { this.dialogs.push(dialog.message()); await dialog.dismiss(); });
  this.log(`Browser: ${config.browser}${this.device ? ` (${this.device})` : ''} | Scenario: ${scenario.pickle.name}`);
});

AfterStep(async function ({ result }) {
  if (config.screenshotOnPass && result.status === Status.PASSED && this.page) {
    this.attach(await this.page.screenshot(), 'image/png');
  }
});

After(async function (scenario) {
  const failed = scenario.result.status === Status.FAILED;
  if (this.page && failed) {
    this.attach(await this.page.screenshot({ fullPage: true }), 'image/png');
    this.attach(`URL at failure: ${this.page.url()}`, 'text/plain');
    this.attach(await this.page.content(), 'text/html');
    if (this.consoleErrors.length) this.attach(this.consoleErrors.join('\n'), 'text/plain');
  }
  if (this.context && config.trace) {
    const file = path.join('reports', 'traces', `${scenario.pickle.id}.zip`);
    await this.context.tracing.stop({ path: file });
    if (failed) this.attach(fs.readFileSync(file), 'application/zip');
  }
  if (this.context) await this.context.close();
});

function writeAllureEnvironment(browserVersion) {
  const dir = 'allure-results';
  fs.mkdirSync(dir, { recursive: true });
  const env = {
    Browser: config.browser,
    'Browser.Version': browserVersion,
    Headless: config.headless,
    Device: config.device || 'Desktop',
    'Base.URL': config.baseUrl,
    'Node.Version': process.version,
    OS: `${process.platform}`,
  };
  fs.writeFileSync(path.join(dir, 'environment.properties'),
    Object.entries(env).map(([k, v]) => `${k}=${v}`).join('\n'));
}
