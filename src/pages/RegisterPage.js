const BasePage = require('./BasePage');

class RegisterPage extends BasePage {
  constructor(page) {
    super(page, '/register.php');
    this.fields = {
      username: this.byTestId('register-username'),
      fullName: this.byTestId('register-fullname'),
      email: this.byTestId('register-email'),
      password: this.byTestId('register-password'),
      confirmPassword: this.byTestId('register-confirm'),
    };
    this.submit = this.byTestId('register-submit');
    this.validationErrors = this.byTestId('validation-error');
  }

  /** @param {{username?, fullName?, email?, password?, confirmPassword?}} data */
  async register(data) {
    for (const [key, locator] of Object.entries(this.fields)) {
      if (data[key] !== undefined) await locator.fill(String(data[key]));
    }
    await this.submit.click();
  }
}

module.exports = RegisterPage;
