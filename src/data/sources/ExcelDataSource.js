// Reads test data from an .xlsx workbook. Each sheet is a "dataset"; the first
// row is the header, and every following row becomes an object keyed by header.
const path = require('path');
const ExcelJS = require('exceljs');

class ExcelDataSource {
  constructor(file) {
    this.file = path.resolve(file);
    this.workbook = null;
  }

  async load() {
    if (!this.workbook) {
      this.workbook = new ExcelJS.Workbook();
      await this.workbook.xlsx.readFile(this.file);
    }
    return this.workbook;
  }

  async getAll(dataset) {
    const wb = await this.load();
    const sheet = wb.getWorksheet(dataset);
    if (!sheet) throw new Error(`Sheet "${dataset}" not found in ${this.file}`);
    const headers = sheet.getRow(1).values.slice(1).map(String);
    const rows = [];
    sheet.eachRow((row, i) => {
      if (i === 1) return;
      const record = {};
      headers.forEach((h, idx) => {
        const cell = row.getCell(idx + 1).value;
        record[h] = cell === null || cell === undefined ? '' : String(cell.text ?? cell);
      });
      rows.push(record);
    });
    return rows;
  }

  async close() {}
}

module.exports = ExcelDataSource;
