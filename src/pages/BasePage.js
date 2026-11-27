// Common behaviour shared by every page object. Pages expose intent-level
// methods (login, search, ...) and keep locators private to the page, so a UI
// change is fixed in one place instead of in every step definition.
class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page, path = '/') {
    this.page = page;
    this.path = path;
  }

  byTestId(id) {
    return this.page.getByTestId(id);
  }

  async open(query = '') {
    await this.page.goto(this.path + query);
    return this;
  }

  get successFlash() {
    return this.byTestId('flash-success');
  }

  get errorFlash() {
    return this.byTestId('flash-error');
  }

  async title() {
    return this.page.title();
  }

  async currentPath() {
    return new URL(this.page.url()).pathname;
  }
}

module.exports = BasePage;
