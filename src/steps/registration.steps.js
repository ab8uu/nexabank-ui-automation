const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

When('I register with the following details:', async function (table) {
  await this.pages.register.register(table.rowsHash());
});

When('I register using {string} from the {string} dataset {string}', async function (key, source, dataset) {
  const record = await this.data.get(source, dataset, key);
  this.scenarioData.record = record;
  this.log(`Test data (${source}:${dataset}): ${JSON.stringify(record)}`);
  await this.pages.register.register(record);
});

Then('I should see the validation error from the dataset', async function () {
  await expect(this.pages.register.validationErrors).toContainText([this.scenarioData.record.expectedError]);
});

Then('I should see the validation error {string}', async function (message) {
  await expect(this.pages.register.validationErrors).toContainText([message]);
});

Then('the registration form should still contain username {string} and email {string}', async function (username, email) {
  await expect(this.pages.register.fields.username).toHaveValue(username);
  await expect(this.pages.register.fields.email).toHaveValue(email);
  await expect(this.pages.register.fields.password).toHaveValue('');
});

Then('the database should contain a user {string} with email {string}', async function (username, email) {
  const rows = await this.data.query('SELECT email, role FROM users WHERE username = ?', [username]);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ email, role: 'customer' });
});
