const BasePage = require('./BasePage');

class LoginPage extends BasePage {
  constructor(page) {
    super(page, '/index.php');
    this.username = this.byTestId('login-username');
    this.password = this.byTestId('login-password');
    this.submit = this.byTestId('login-submit');
    this.registerLink = this.byTestId('link-register');
  }

  async login(username, password) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }
}

module.exports = LoginPage;
