const BasePage = require('./BasePage');

class SearchPage extends BasePage {
  constructor(page) {
    super(page, '/search.php');
    this.input = this.byTestId('search-input');
    this.typeFilter = this.byTestId('search-type');
    this.submit = this.byTestId('search-submit');
    this.resultRows = this.byTestId('search-result-row');
    this.resultDescriptions = this.byTestId('result-description');
    this.resultTypes = this.byTestId('result-type');
    this.count = this.byTestId('search-count');
    this.term = this.byTestId('search-term');
    this.emptyMessage = this.byTestId('search-empty');
  }

  async search(term, type = 'all') {
    await this.input.fill(term);
    await this.typeFilter.selectOption(type.toLowerCase());
    await this.submit.click();
  }

  async descriptions() {
    return this.resultDescriptions.allInnerTexts();
  }

  async types() {
    return this.resultTypes.allInnerTexts();
  }
}

module.exports = SearchPage;
