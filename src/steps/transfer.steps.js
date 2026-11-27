const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

When('I transfer {string} to account {string}', async function (amount, toAccount) {
  await this.pages.transfer.transfer(toAccount, amount);
});

When('I transfer using {string} from the {string} dataset {string}', async function (key, source, dataset) {
  const record = await this.data.get(source, dataset, key);
  this.scenarioData.record = record;
  this.scenarioData.balanceBefore = await this.pages.transfer.balanceValue();
  this.log(`Test data (${source}:${dataset}): ${JSON.stringify(record)}`);
  await this.pages.transfer.transfer(record.toAccount, record.amount);
});

Then('the transfer outcome should match the dataset', async function () {
  const { expected, message, amount } = this.scenarioData.record;
  const before = this.scenarioData.balanceBefore;
  if (expected === 'success') {
    await expect(this.pages.transfer.successFlash).toHaveText(message);
    const after = await this.pages.transfer.balanceValue();
    expect(after).toBeCloseTo(before - Number(amount), 2);
  } else {
    await expect(this.pages.transfer.errorFlash).toHaveText(message);
    expect(await this.pages.transfer.balanceValue()).toBeCloseTo(before, 2);
  }
});

Then('the transfer page balance should be {string}', async function (balance) {
  await expect(this.pages.transfer.balance).toHaveText(balance);
});

Then('the database balance of {string} should be {float}', async function (accountNumber, balance) {
  const [row] = await this.data.query('SELECT balance FROM accounts WHERE account_number = ?', [accountNumber]);
  expect(Number(row.balance)).toBeCloseTo(balance, 2);
});

When('a transfer request is posted without a CSRF token', async function () {
  // Uses the logged-in browser session's cookies, but omits the hidden token --
  // exactly what a forged cross-site form would send.
  this.scenarioData.response = await this.page.request.post('/transfer.php', {
    form: { to_account: 'NEXA-0002-ALI', amount: '100' },
  });
});

Then('the response status should be {int}', async function (status) {
  expect(this.scenarioData.response.status()).toBe(status);
});
