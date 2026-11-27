# Writing and Running Tests

## 1. Write the scenario (Gherkin)

Add a scenario to the right file in `features/`, or create a new `*.feature` file.
Reuse existing steps where you can — run `npx cucumber-js --dry-run` to see which steps are defined.

```gherkin
@transfer @resetdb
Feature: Fund transfer

  Background:
    Given I am logged in as "zara"
    And I am on the transfer page

  Scenario: Successful transfer updates both balances
    When I transfer "250.00" to account "NEXA-0002-ALI"
    Then I should see the success message "Transferred $250.00 to NEXA-0002-ALI."
    And the database balance of "NEXA-0002-ALI" should be 2050.50
```

### Data-driven with inline examples
```gherkin
  Scenario Outline: Filter search results by type
    When I search for "<term>" with type "<type>"
    Then I should see <count> search results

    Examples:
      | term    | type  | count |
      | grocery | debit | 1     |
```

### Data-driven from an external source
The Examples table lists record keys. The step loads the full record from the named source:
```gherkin
  Scenario Outline: Data-driven search from Excel - <case>
    When I search using "<case>" from the "excel" dataset "Search"
    Then the number of search results should match the dataset

    Examples:
      | case        |
      | salary_all  |
      | no_match    |
```
Source names: `excel` (sheet name), `db` (table name), `redis` (dataset), `json` (top-level key).
See [TEST_DATA.md](TEST_DATA.md).

### Tags
| Tag | Meaning |
|---|---|
| `@smoke` | critical-path checks; run on every PR |
| `@security` | access control, CSRF, output encoding |
| `@data-excel` / `@data-db` / `@data-redis` / `@data-json` | which data source the scenario uses |
| `@resetdb` | changes data, so the DB is reset before the scenario |
| `@wip` | work in progress, excluded from the `regression` profile |
| `@mobile` | mobile-experience scenarios |
| `@device:<Name>` | run this scenario on a Playwright device, underscores for spaces: `@device:Pixel_7`, `@device:iPhone_13` |

## 2. Add the step definition (only if the step is new)

Run the scenario. Cucumber prints a ready-made snippet for any undefined step. Put it in the matching
`src/steps/*.steps.js` and call **page objects**, not raw selectors:

```js
When('I transfer {string} to account {string}', async function (amount, toAccount) {
  await this.pages.transfer.transfer(toAccount, amount);
});
```

Inside a step, `this` is the World (`src/support/world.js`):

| Property | What it is |
|---|---|
| `this.page` | Playwright `Page` for this scenario |
| `this.pages.<name>` | page objects (`login`, `register`, `dashboard`, `search`, `transfer`, `support`, `inbox`, `nav`) |
| `this.data` | DataManager: `get(source, dataset, key)`, `getAll(...)`, `query(sql, params)` |
| `this.scenarioData` | scratch object for passing values between steps |
| `this.log(text)` / `this.attach(buf, mime)` | add logs or files to the report |

Assertions use Playwright's `expect`, which retries until the condition holds or times out, so explicit waits are rarely needed.

## 3. Add a page object (only for a new page)

```js
// src/pages/StatementPage.js
const BasePage = require('./BasePage');
class StatementPage extends BasePage {
  constructor(page) {
    super(page, '/statement.php');
    this.downloadButton = this.byTestId('statement-download');
  }
  async download() { await this.downloadButton.click(); }
}
module.exports = StatementPage;
```
Then register it in `src/pages/PageManager.js` (`statement: StatementPage`). Steps like
`Given I am on the statement page` and `Then I should be on the "statement" page` work straight away.

## 4. Run

```bash
npm run app:start                               # terminal 1
npx cucumber-js features/transfer.feature       # terminal 2
BROWSER=firefox HEADLESS=false npx cucumber-js --tags @smoke
npm run report                                  # open the Allure report
```

## 5. Debugging a failure
1. Open the Allure report. The failed step has a screenshot, the page HTML and the URL attached.
2. Re-run headed and slowed down: `npm run test:headed -- --name "<scenario name>"`.
3. Record a trace: `RECORD_TRACE=true npx cucumber-js --name "..."`, then
   `npx playwright show-trace reports/traces/<id>.zip`.
