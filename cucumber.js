// Cucumber profiles. Select with: npx cucumber-js -p <profile>
// Tag filters can be added on the command line, e.g. --tags "@smoke and not @security".
const common = {
  require: ['src/support/**/*.js', 'src/steps/**/*.js'],
  format: [
    'progress-bar',
    'html:reports/cucumber-report.html',
    'json:reports/cucumber-report.json',
    'allure-cucumberjs/reporter:reports/allure-formatter.log', // own file: only one formatter may use stdout
  ],
  formatOptions: {
    snippetInterface: 'async-await',
    resultsDir: 'allure-results',
    labels: [
      { pattern: [/@feature:(.*)/], name: 'feature' },
      { pattern: [/@severity:(.*)/], name: 'severity' },
    ],
  },
};

module.exports = {
  default: { ...common },
  smoke: { ...common, tags: '@smoke' },
  regression: { ...common, tags: 'not @wip' },
  ci: { ...common, format: [...common.format.filter((f) => f !== 'progress-bar'), 'summary'], retry: 1 },
};
