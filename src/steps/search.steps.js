const { When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

When('I search for {string}', async function (term) {
  await this.pages.search.search(term);
});

When('I search for {string} with type {string}', async function (term, type) {
  await this.pages.search.search(term, type);
});

When('I search using {string} from the {string} dataset {string}', async function (key, source, dataset) {
  const record = await this.data.get(source, dataset, key);
  this.scenarioData.record = record;
  this.log(`Test data (${source}:${dataset}): ${JSON.stringify(record)}`);
  await this.pages.search.search(record.term, record.type);
});

Then('I should see {int} search results', async function (count) {
  await expect(this.pages.search.resultRows).toHaveCount(count);
  await expect(this.pages.search.count).toHaveText(String(count));
});

Then('the number of search results should match the dataset', async function () {
  const expected = Number(this.scenarioData.record.expectedCount);
  await expect(this.pages.search.resultRows).toHaveCount(expected);
  if (expected === 0) await expect(this.pages.search.emptyMessage).toBeVisible();
});

Then('every result description should contain {string}', async function (term) {
  for (const d of await this.pages.search.descriptions()) {
    expect(d.toLowerCase()).toContain(term.toLowerCase());
  }
});

Then('every result type should be {string}', async function (type) {
  const types = await this.pages.search.types();
  expect(types.length).toBeGreaterThan(0);
  expect(new Set(types)).toEqual(new Set([type]));
});

Then('I should see the no results message', async function () {
  await expect(this.pages.search.emptyMessage).toHaveText('No matching transactions.');
  await expect(this.pages.search.resultRows).toHaveCount(0);
});

Then('the search results should match the database rows for {string} containing {string}', async function (username, term) {
  const rows = await this.data.query(
    `SELECT t.description FROM transactions t JOIN accounts a ON a.id = t.account_id
     JOIN users u ON u.id = a.user_id WHERE u.username = ? AND t.description LIKE ?`,
    [username, `%${term}%`]
  );
  const expected = rows.map((r) => r.description).sort();
  expect((await this.pages.search.descriptions()).sort()).toEqual(expected);
});

Then('the search term should be displayed literally as {string}', async function (term) {
  await expect(this.pages.search.term).toHaveText(term);
  await expect(this.pages.search.input).toHaveValue(term);
  await expect(this.page.locator('[data-testid="search-term"] img')).toHaveCount(0);
});
