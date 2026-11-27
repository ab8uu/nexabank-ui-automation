// Reads test data from a JSON file: { "<dataset>": [ {...}, {...} ] }.
// Also serves as the template for adding any new data source: implement
// getAll(dataset) and close(), then register it in DataManager.
const fs = require('fs');
const path = require('path');

class JsonDataSource {
  constructor(file) {
    this.file = path.resolve(file);
    this.data = null;
  }

  async getAll(dataset) {
    if (!this.data) this.data = JSON.parse(fs.readFileSync(this.file, 'utf8'));
    if (!this.data[dataset]) throw new Error(`Dataset "${dataset}" not found in ${this.file}`);
    return this.data[dataset].map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, String(v)])));
  }

  async close() {}
}

module.exports = JsonDataSource;
