# Test Data Sources

All sources go through `src/data/DataManager.js`, so they behave the same way: a **dataset** is a list of
records, and each record is found by its `key` column (or `case_name` for the database).

| Source | Name in Gherkin | Dataset = | File / location | Used by |
|---|---|---|---|---|
| Excel | `"excel"` | sheet name | `test-data/test-data.xlsx` (`Login`, `Registration`, `Search`) | login, registration, search |
| MySQL | `"db"` | table name | `test_login_data` table, created by `app/db/schema.sql` | login |
| Redis | `"redis"` | dataset name | loaded from `test-data/redis-seed.json` by `npm run data:redis` | transfer |
| JSON | `"json"` | top-level key | `test-data/test-data.json` (`users`, `support`) | user accounts, support |

## Excel
- The first row holds the headers. Every later row is one record. Testers can edit the workbook in Excel.
- `npm run data:excel` regenerates the workbook from `scripts/generate-excel.js`, which keeps the data reviewable in pull requests. If you edit the `.xlsx` by hand, update the script too, or stop running it.

## Database
- The `test_login_data` table lives in the application's own database. Change it in `app/db/schema.sql`.
- Steps can also check the UI against the database directly, for example:
  `this.data.query('SELECT balance FROM accounts WHERE account_number = ?', [acct])`.

## Redis
Each record is a hash at `testdata:<dataset>:<key>`, and the set `testdata:<dataset>` lists the keys:
```
redis-cli SMEMBERS testdata:transfer
redis-cli HGETALL  testdata:transfer:insufficient
```
To change the data, edit `test-data/redis-seed.json` and run `npm run data:redis`. `npm test` reseeds Redis automatically.

## Adding a new source
1. Create `src/data/sources/XyzDataSource.js` with `async getAll(dataset)` (returning an array of plain objects with string values) and `async close()`.
2. Register it in `FACTORIES` in `DataManager.js`.
3. Use it from Gherkin: `... using "<case>" from the "xyz" dataset "<name>"`.
