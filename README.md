# NexaBank UI Test Automation Framework

![UI Tests](../../actions/workflows/ui-tests.yml/badge.svg)

A BDD Web UI test automation framework built with **Playwright**, **Cucumber (Gherkin)** and **Allure**,
using the **Page Object Model**, with test data from **Excel, MySQL, Redis and JSON**.
The system under test is **NexaBank**, a PHP/MySQL online-banking web app included in [`app/`](app/).

> Software Testing — Project Phase 2: *Building a UI Test Automation Solution*

**Group members**

| Name | Roll no. | GitHub |
|---|---|---|
| Abdul Rehman | 23F-3004 | [@ab8uu](https://github.com/ab8uu) |
| Mahad Ashraf | 23F-3007 | [@MahadAsh](https://github.com/MahadAsh) |

| Requirement (from the brief) | Where it is implemented |
|---|---|
| Web UI automation, multiple browsers/platforms | Playwright via [`BrowserFactory`](src/core/BrowserFactory.js) — chromium, firefox, webkit, installed Chrome/Edge/Firefox, mobile emulation |
| Gherkin + BDD tool | Cucumber.js, [`features/*.feature`](features/) |
| Scenario Outline / data-driven | Every feature file; Examples tables + external data sources |
| Allure reporting | `allure-cucumberjs` reporter, screenshots/HTML/logs on failure, one merged report per CI run |
| Data from Excel, Database, Redis | [`src/data/`](src/data/) — `ExcelDataSource`, `DatabaseDataSource`, `RedisDataSource` (+ `JsonDataSource`) |
| Page Object Model | [`src/pages/`](src/pages/) |
| Example tests (login, search, forms) | Login, registration, search, transfer, support, navigation — 76 scenarios |
| GitHub workflows, run on every merge | [`.github/workflows/`](.github/workflows/) — runs on push to `main`, PRs, nightly, manual |
| Documentation | This README + [`docs/`](docs/) |

---

## 1. Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Node.js | 22+ | runs the framework |
| PHP | 8.x with `pdo_mysql` | runs NexaBank (MAMP/XAMPP PHP is fine — the launcher enables `pdo_mysql` automatically) |
| MySQL | 5.7+ / 8.x | app database **and** DB test-data source |
| Redis | 6+ | Redis test-data source (`docker run -d -p 6379:6379 redis:7` works) |
| Java | 8+ | only for generating the Allure HTML report locally |

## 2. Setup

```bash
git clone <your-repo-url>
cd ST-Project
npm install
npx playwright install            # downloads chromium, firefox, webkit
cp .env.example .env              # optional: edit DB credentials, browser, etc.
npm run db:reset                  # create + seed the nexabank_st database
npm run data:redis                # load Redis test data
```

## 3. Running

Start the application in one terminal (it stays running):

```bash
npm run app:start                 # http://127.0.0.1:8080
```

Run tests in another:

```bash
npm test                          # full suite (resets DB + Redis first), chromium headless
npm run test:smoke                # @smoke scenarios only
npm run test:firefox              # or test:webkit / test:chromium
npm run test:mobile               # Pixel 7 emulation
npm run test:headed               # watch the browser, slowed down

npx cucumber-js features/search.feature              # one feature
npx cucumber-js --tags "@data-excel"                 # by tag
npx cucumber-js --tags "@transfer and not @security" # tag expressions
npx cucumber-js --name "Successful transfer"         # by scenario name
```

Demo accounts: `zara / Password123`, `ali / Hunter2!`, `admin / Admin@2026`.

### Configuration

All settings are environment variables (or `.env`) — see [`.env.example`](.env.example).

| Variable | Default | Purpose |
|---|---|---|
| `BROWSER` | `chromium` | `chromium`, `firefox`, `webkit` (Playwright builds), or `chrome`, `edge`, `moz-firefox` (browsers installed on the machine) |
| `HEADLESS` | `true` | show the browser when `false` |
| `DEVICE` | – | Playwright device name for mobile emulation of the whole run, e.g. `iPhone 13`. Single scenarios can use a `@device:Pixel_7` tag instead |
| `BASE_URL` | `http://127.0.0.1:8080` | point the suite at any deployed NexaBank |
| `SCREENSHOT_ON_PASS` / `RECORD_VIDEO` / `RECORD_TRACE` | `false` | extra evidence |
| `DB_*`, `REDIS_URL`, `EXCEL_FILE`, `JSON_FILE` | see file | data sources |

## 4. Reports

| Report | Location |
|---|---|
| **Example report** | [`docs/sample-report/index.html`](docs/sample-report/index.html): a full run (76 scenarios, chromium). Download and open it in a browser, no server needed |
| **Allure** (main) | `npm run report` → generates `allure-report/` and opens it |
| Cucumber HTML | `reports/cucumber-report.html` |
| Cucumber JSON | `reports/cucumber-report.json` |
| CI | merged 3-browser Allure report, downloadable from each workflow run (**allure-report** artifact) |

The Allure report shows pass/fail per feature, step-by-step logs, the test-data record each
data-driven case used, the browser/environment, and — on failure — a full-page screenshot, the page
HTML, the URL and any browser console errors.

## 5. Project structure

```
ST-Project/
├── app/                      # System under test: NexaBank (PHP)
│   └── db/schema.sql         # schema + seed data + DB test-data table
├── features/                 # Gherkin feature files (what is tested)
├── src/
│   ├── config/config.js      # env-driven configuration
│   ├── core/BrowserFactory.js# browser/device creation
│   ├── pages/                # Page Object Model (+ components/NavBar, PageManager)
│   ├── data/                 # DataManager + Excel/DB/Redis/JSON data sources
│   ├── steps/                # step definitions (glue: Gherkin -> page objects)
│   └── support/              # Cucumber World + hooks (lifecycle, evidence)
├── test-data/                # test-data.xlsx, test-data.json, redis-seed.json
├── scripts/                  # start app, reset DB, seed Redis, build Excel
├── docs/                     # architecture, writing tests, GitHub guide
├── .github/                  # CI workflows, PR + issue templates
└── cucumber.js               # Cucumber profiles (default, smoke, regression, ci)
```

## 6. Further documentation

- [Architecture & design decisions](docs/ARCHITECTURE.md)
- [Writing and running tests](docs/WRITING_TESTS.md)
- [GitHub workflow: branches, PRs, issues, CI](docs/GITHUB_GUIDE.md)
- [Test data sources](docs/TEST_DATA.md)
