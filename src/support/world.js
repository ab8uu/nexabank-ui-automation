// Custom Cucumber World: per-scenario state shared between steps
// (Playwright page, page objects, data manager, scratch values).
const { setWorldConstructor, World, setDefaultTimeout } = require('@cucumber/cucumber');
const config = require('../config/config');
const dataManager = require('../data/DataManager');

setDefaultTimeout(60 * 1000);

class CustomWorld extends World {
  constructor(options) {
    super(options);
    this.config = config;
    this.data = dataManager;
    this.context = null;
    this.page = null;
    this.pages = null;
    this.scenarioData = {};
  }
}

setWorldConstructor(CustomWorld);
