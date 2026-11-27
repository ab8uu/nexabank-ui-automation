// Steps shared by several features: navigation, auth, flash messages.
const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

Given('I am on the {word} page', async function (name) {
  await this.pages.get(name).open();
});

When('I open the {string} page directly', async function (name) {
  await this.pages.get(name).open();
});

Given('I am logged in as {string}', async function (userKey) {
  const user = await this.data.get('json', 'users', userKey);
  this.scenarioData.user = user;
  await this.pages.login.open();
  await this.pages.login.login(user.username, user.password);
  await expect(this.pages.dashboard.heading).toHaveText(`Hello, ${user.fullName}`);
});

When('I log in as {string}', async function (userKey) {
  const user = await this.data.get('json', 'users', userKey);
  await this.pages.login.open();
  await this.pages.login.login(user.username, user.password);
  await expect(this.pages.dashboard.heading).toBeVisible();
});

When('I log in with username {string} and password {string}', async function (username, password) {
  await this.pages.login.login(username, password);
});

When('I log out', async function () {
  await this.pages.nav.logout();
});

Then(/^I should (?:be|stay) on the "([^"]+)" page$/, async function (name) {
  const target = this.pages.get(name);
  await expect(this.page).toHaveURL(new RegExp(`${target.path.replace('.', '\\.')}(\\?.*)?$`));
});

Then('I should see the error message {string}', async function (message) {
  await expect(this.pages.login.errorFlash).toHaveText(message);
});

Then('I should see the success message {string}', async function (message) {
  await expect(this.pages.login.successFlash).toHaveText(message);
});

Then('the page title should contain {string}', async function (text) {
  await expect(this.page).toHaveTitle(new RegExp(text));
});

Then('the page should fit the screen width', async function () {
  // No horizontal scrolling: content must not be wider than the viewport.
  const { scrollWidth, innerWidth } = await this.page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
});

Then('no dialog should have been opened', async function () {
  expect(this.dialogs).toEqual([]);
});
