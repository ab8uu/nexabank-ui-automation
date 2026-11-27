# GitHub Workflow Guide

## Repository setup (once)
1. Create a **private** repository and add your group partner as a collaborator.
2. Push the project to `main`.

### Team rule: everything goes through a pull request
We don't push directly to `main`. Every change, however small, is made on a branch and merged through a
PR that your partner has approved and that has green checks.

## Task tracking with issues
- Break the work into issues using the **Test task** template, for example "Search feature tests", "Redis data source" or "CI workflow".
- Assign each issue to one group member, and label it (`task`, `bug`, `docs`, `ci`).
- Use a **GitHub Project** board (Todo → In progress → In review → Done) linked to the issues.
- Report failing tests or app defects with the **Bug report** template. Include a link to the Allure report.

## Branching
```
main                      always green; changed only through PRs
 ├── feature/search-tests
 ├── feature/redis-datasource
 ├── fix/transfer-flaky-wait
 └── docs/readme-setup
```
```bash
git checkout main && git pull
git checkout -b feature/search-tests
# ... work, commit in small logical steps ...
git push -u origin feature/search-tests
```
Commit messages should be short and imperative: `Add Excel-driven search scenarios`,
`Fix transfer page balance locator`. Reference the issue: `Closes #12`.

## Pull requests
1. Open a PR into `main`. The template asks for a summary, the linked issue and a checklist.
2. **PR Checks** runs automatically:
   - a dry run that fails on any undefined or ambiguous Gherkin step
   - the `@smoke` suite on Chromium
3. Your partner reviews it: are locators kept in page objects, is the data in the right source, are the scenarios readable?
4. Merge with **Squash and merge** once it's approved and green. Delete the branch.

## CI workflows (`.github/workflows/`)

| Workflow | Trigger | What it does |
|---|---|---|
| `pr-checks.yml` | every PR into `main` | step-definition dry run + smoke tests |
| `ui-tests.yml` | **every push to `main`, so every merged branch**, and every PR | full suite on **chromium, firefox and webkit** in parallel. MySQL and Redis run as service containers. The Allure results are merged into one report, uploaded as the **allure-report** artifact |

Pipeline for each browser:
```
checkout → PHP 8.3 + Node 22 → npm ci → install browser → reset MySQL + seed Redis
        → start NexaBank → cucumber-js -p ci (1 retry) → upload results
                                     ↓
                    report job: merge results → allure generate → upload report
```
