const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

When('I send a support message with subject {string} and body {string}', async function (subject, body) {
  await this.pages.support.sendMessage(subject, body);
  await expect(this.pages.support.successFlash).toBeVisible();
});

When('I submit a support message using {string} from the {string} dataset {string}', async function (key, source, dataset) {
  const record = await this.data.get(source, dataset, key);
  this.scenarioData.record = record;
  this.log(`Test data (${source}:${dataset}): ${JSON.stringify(record)}`);
  await this.pages.support.sendMessage(record.subject, record.body);
});

Then('the support outcome should match the dataset', async function () {
  const { expected, message, body } = this.scenarioData.record;
  if (expected === 'success') {
    await expect(this.pages.support.successFlash).toHaveText(message);
    // Stored message is listed back as literal text (HTML is encoded, not executed).
    await expect(this.pages.support.messageBodies.first()).toHaveText(body);
    expect(this.dialogs).toEqual([]);
  } else {
    await expect(this.pages.support.errorFlash).toHaveText(message);
  }
});

Then('the inbox should contain the message {string}', async function (body) {
  await expect(this.pages.inbox.heading).toBeVisible();
  await expect(this.pages.inbox.bodies).toContainText([body]);
});

Then('I should see the forbidden page', async function () {
  await expect(this.pages.inbox.forbidden).toHaveText('403');
});
