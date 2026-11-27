const BasePage = require('./BasePage');

class DashboardPage extends BasePage {
  constructor(page) {
    super(page, '/dashboard.php');
    this.heading = this.byTestId('dashboard-heading');
    this.balance = this.byTestId('account-balance');
    this.accountNumber = this.byTestId('account-number');
    this.welcome = this.byTestId('welcome-message');
    this.transactionRows = this.byTestId('transaction-row');
  }

  /** Balance as a number, e.g. "$5,200.00" -> 5200 */
  async balanceValue() {
    return Number((await this.balance.innerText()).replace(/[$,]/g, ''));
  }
}

module.exports = DashboardPage;
