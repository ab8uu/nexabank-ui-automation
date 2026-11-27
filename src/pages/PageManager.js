// Lazily creates one instance of each page object per scenario, so steps can
// write `this.pages.login.login(...)` without constructing pages themselves.
const LoginPage = require('./LoginPage');
const RegisterPage = require('./RegisterPage');
const DashboardPage = require('./DashboardPage');
const SearchPage = require('./SearchPage');
const TransferPage = require('./TransferPage');
const SupportPage = require('./SupportPage');
const InboxPage = require('./InboxPage');
const NavBar = require('./components/NavBar');

const REGISTRY = {
  login: LoginPage,
  register: RegisterPage,
  dashboard: DashboardPage,
  search: SearchPage,
  transfer: TransferPage,
  support: SupportPage,
  inbox: InboxPage,
  nav: NavBar,
};

class PageManager {
  constructor(page) {
    this.page = page;
    this.cache = {};
    for (const name of Object.keys(REGISTRY)) {
      Object.defineProperty(this, name, { get: () => this.get(name) });
    }
  }

  get(name) {
    const key = name.toLowerCase();
    const PageClass = REGISTRY[key];
    if (!PageClass) throw new Error(`No page object registered for "${name}"`);
    if (!this.cache[key]) this.cache[key] = new PageClass(this.page);
    return this.cache[key];
  }
}

module.exports = PageManager;
