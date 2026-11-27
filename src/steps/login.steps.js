const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

When('I log in using {string} from the {string} dataset {string}', async function (key, source, dataset) {
  const record = await this.data.get(source, dataset, key);
  this.scenarioData.record = record;
  this.log(`Test data (${source}:${dataset}): ${JSON.stringify(record)}`);
  await this.pages.login.open();
  await this.pages.login.login(record.username, record.password);
});

Then('the login outcome should match the expected result', async function () {
  const { expected, message } = this.scenarioData.record;
  if (expected === 'success') {
    await expect(this.page).toHaveURL(/dashboard\.php/);
    await expect(this.pages.dashboard.heading).toHaveText(message);
  } else {
    await expect(this.page).toHaveURL(/index\.php/);
    await expect(this.pages.login.errorFlash).toHaveText(message);
  }
});
