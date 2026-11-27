const BasePage = require('./BasePage');

class SupportPage extends BasePage {
  constructor(page) {
    super(page, '/support.php');
    this.subject = this.byTestId('support-subject');
    this.body = this.byTestId('support-body');
    this.submit = this.byTestId('support-submit');
    this.messageBodies = this.byTestId('support-message-body');
  }

  async sendMessage(subject, body) {
    if (subject) await this.subject.selectOption(subject);
    await this.body.fill(body ?? '');
    await this.submit.click();
  }
}

module.exports = SupportPage;
