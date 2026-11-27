// Top navigation bar -- a reusable component shared by all authenticated pages.
class NavBar {
  constructor(page) {
    this.page = page;
  }

  link(name) {
    return this.page.getByTestId(`nav-${name.toLowerCase()}`);
  }

  get greeting() {
    return this.page.getByTestId('nav-greeting');
  }

  async goTo(name) {
    await this.link(name).click();
  }

  async logout() {
    await this.link('logout').click();
  }
}

module.exports = NavBar;
