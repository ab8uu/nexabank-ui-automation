const BasePage = require('./BasePage');

class InboxPage extends BasePage {
  constructor(page) {
    super(page, '/inbox.php');
    this.heading = this.byTestId('inbox-heading');
    this.forbidden = this.byTestId('forbidden-heading');
    this.bodies = this.byTestId('inbox-body');
  }
}

module.exports = InboxPage;
