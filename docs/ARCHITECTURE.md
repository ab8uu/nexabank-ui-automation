# Architecture & Design Decisions

## Layers

```
 Feature files (Gherkin)        features/*.feature          WHAT is tested, business language
          │
 Step definitions               src/steps/*.steps.js        glue: maps sentences to actions
          │
 Page objects                   src/pages/*.js              HOW to interact with each page
          │                     src/data/DataManager.js     WHERE test data comes from
 Playwright                     src/core/BrowserFactory.js  WHICH browser/device
          │
 NexaBank (PHP + MySQL)         app/
```

Each layer only talks to the one below it. Feature files never contain selectors, step definitions
never contain selectors, and page objects never contain assertions about business rules.

## Design decisions

### Page Object Model (`src/pages/`)
- **Why:** UI changes are the main cause of test maintenance. With POM, a changed field is fixed in one
  page class rather than in every step that uses it.
- `BasePage` holds shared behaviour (`open`, flash messages, `byTestId`).
- `NavBar` is a **component object**: it appears on every page, so it is modelled once and reused.
- `PageManager` lazily creates one instance of each page per scenario, so steps write
  `this.pages.transfer.transfer(...)` and never construct pages. Adding a page = one class + one registry line.

### `data-testid` locators
The app was changed to expose `data-testid` attributes on everything the tests touch. These are
independent of styling and text, so redesigns and copy changes don't break tests. Playwright's
`getByTestId` uses them directly.

### BDD with Cucumber
- Scenarios are written in business language so non-developers (e.g. a product owner) can review them.
- **Scenario Outline** is used in every feature: both with inline Examples (small fixed sets) and with
  **external datasets** — the Examples table lists only *case keys*, and the step loads the full record
  from Excel/DB/Redis/JSON. That keeps feature files readable while data lives where testers manage it.
- Tags (`@smoke`, `@security`, `@data-excel`, `@resetdb`, feature tags) drive selective runs and CI profiles.

### Data sources — Strategy pattern (`src/data/`)
Every source implements the same two methods, `getAll(dataset)` and `close()`. `DataManager` chooses
the adapter by name (`"excel"`, `"db"`, `"redis"`, `"json"`), caches datasets for the run, and offers
`get(source, dataset, key)`. Steps don't know or care where data lives, so switching a scenario from
Excel to Redis is a one-word change in the feature file. Adding a source (CSV, an API, MongoDB) means one
new class and one line in `FACTORIES`. `DatabaseDataSource` also exposes `query()` so tests can check the
UI against the real database (e.g. balances after a transfer).

### Browser factory & configuration
All runtime choices (browser, headless, device, timeouts, URLs, credentials) come from environment
variables via `src/config/config.js`. The same code runs locally, against a staging URL, or in a CI
matrix — no code edits. `BrowserFactory` maps names to Playwright engines/channels and supports
device emulation for mobile coverage.

### Test isolation
- **One browser per run, one fresh `BrowserContext` per scenario** — fast startup, but no cookies or
  storage leak between scenarios.
- Scenarios that change persistent data are tagged **`@resetdb`**; a hook rebuilds the database from
  `app/db/schema.sql` before each, so every scenario starts from a known state and can run in any order.

### Reporting & evidence (`src/support/hooks.js`)
On failure the hook attaches a full-page screenshot, the page HTML, the URL and browser console errors.
Data-driven steps log the exact record used. Optional screenshots on every step, videos and Playwright
traces can be enabled through env vars. Allure groups results by feature, shows the environment
(browser, version, URL) and, in CI, keeps trend history across runs.

## Changes made to the application under test
NexaBank comes from an earlier Information Security assignment, where it had deliberately vulnerable
code paths. For this project it was adapted:

| Change | Reason |
|---|---|
| Removed the vulnerable code paths, kept only the secure implementation | a realistic production-like target; security behaviour becomes test cases (`@security`) |
| DB settings from environment variables | runs unchanged on MAMP and in GitHub Actions service containers |
| New **registration** page with server-side validation | rich form-validation scenarios |
| Search **type filter**, transfer **validations** (own account, missing account, non-numeric), support **subject** | more meaningful data-driven cases |
| `data-testid` attributes | stable locators |
| `test_login_data` table in the schema | the database test-data source |
| Re-runnable `schema.sql` | resets state before runs and for `@resetdb` scenarios |
