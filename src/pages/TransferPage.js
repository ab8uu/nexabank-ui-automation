const BasePage = require('./BasePage');

class TransferPage extends BasePage {
  constructor(page) {
    super(page, '/transfer.php');
    this.toAccount = this.byTestId('transfer-to');
    this.amount = this.byTestId('transfer-amount');
    this.submit = this.byTestId('transfer-submit');
    this.balance = this.byTestId('transfer-balance');
  }

  async transfer(toAccount, amount) {
    await this.toAccount.fill(String(toAccount ?? ''));
    await this.amount.fill(String(amount ?? ''));
    await this.submit.click();
  }

  async balanceValue() {
    return Number((await this.balance.innerText()).replace(/[$,]/g, ''));
  }
}

module.exports = TransferPage;
