## Summary
<!-- What does this PR change and why? -->

Closes #<!-- issue number -->

## Type of change
- [ ] New test scenario(s) / feature file
- [ ] New or updated page object
- [ ] Framework / data source / config change
- [ ] Application (NexaBank) change
- [ ] CI / documentation

## How was it tested?
- [ ] `npm test` passes locally
- [ ] Ran on another browser (`npm run test:firefox` / `test:webkit`)
- [ ] `npx cucumber-js --dry-run --strict` reports no undefined steps

## Checklist
- [ ] Locators live in page objects only (no selectors in step definitions)
- [ ] New test data added to the right source (Excel / DB / Redis / JSON)
- [ ] State-changing scenarios are tagged `@resetdb`
- [ ] Docs updated if behaviour or usage changed
