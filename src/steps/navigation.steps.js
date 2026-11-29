const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

// "Admin Inbox" -> nav-inbox, "Dashboard" -> nav-dashboard
const linkId = (label) => label.replace(/^Admin\s+/i, '');

Then('I should see the navigation links {string}', async function (labels) {
  for (const label of labels.split(',').map((s) => s.trim())) {
    await expect(this.pages.nav.link(linkId(label))).toBeVisible();
  }
});

Then('I should see the {string} navigation link', async function (label) {
  await expect(this.pages.nav.link(linkId(label))).toBeVisible();
});

Then('I should not see the {string} navigation link', async function (label) {
  await expect(this.pages.nav.link(linkId(label))).toHaveCount(0);
});

Then('the {string} navigation link visibility should be {string}', async function (label, state) {
  const link = this.pages.nav.link(linkId(label));
  if (state === 'visible') await expect(link).toBeVisible();
  else await expect(link).toHaveCount(0);
});

Then('the navigation should greet {string}', async function (name) {
  await expect(this.pages.nav.greeting).toHaveText(`Hi, ${name}`);
});

When('I click the {string} navigation link', async function (label) {
  await this.pages.nav.goTo(linkId(label));
});

Then('the dashboard heading should be {string}', async function (text) {
  await expect(this.pages.dashboard.heading).toHaveText(text);
});

Then('the dashboard balance should be {string}', async function (balance) {
  await expect(this.pages.dashboard.balance).toHaveText(balance);
});

Then('the dashboard should list a transaction {string}', async function (description) {
  await expect(this.pages.dashboard.transactionRows.filter({ hasText: description })).toHaveCount(1);
});

Then('the dashboard should show the account number and balance for {string}', async function (userKey) {
  const user = await this.data.get('excel', 'Users', userKey);
  await expect(this.pages.dashboard.accountNumber).toHaveText(user.account);
  expect(await this.pages.dashboard.balanceValue()).toBeCloseTo(Number(user.balance), 2);
});

When('I open the dashboard with the fragment {string}', async function (fragment) {
  // A hash-only change is a same-document navigation, so reload to run the page script.
  await this.page.goto(`/dashboard.php#${encodeURIComponent(fragment)}`);
  await this.page.reload();
});

Then('the welcome message should read {string}', async function (text) {
  await expect(this.pages.dashboard.welcome).toHaveText(text);
  await expect(this.page.locator('#welcome b')).toHaveCount(0);
});
