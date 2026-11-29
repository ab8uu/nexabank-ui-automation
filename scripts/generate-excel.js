// Builds test-data/test-data.xlsx from a readable definition below, so the
// workbook can be regenerated (and reviewed in diffs) instead of hand-edited.
// Testers can also edit the .xlsx directly in Excel -- the suite only reads it.
const path = require('path');
const ExcelJS = require('exceljs');

const SHEETS = {
  Login: [
    ['key', 'username', 'password', 'expected', 'message'],
    ['valid_zara', 'zara', 'Password123', 'success', 'Hello, Zara Khan'],
    ['valid_admin', 'admin', 'Admin@2026', 'success', 'Hello, Site Admin'],
    ['wrong_password', 'ali', 'wrongpass', 'failure', 'Invalid credentials.'],
    ['empty_password', 'zara', '', 'failure', 'Username and password are required.'],
    ['empty_username', '', 'Password123', 'failure', 'Username and password are required.'],
    ['case_sensitive_password', 'zara', 'password123', 'failure', 'Invalid credentials.'],
  ],
  Registration: [
    ['key', 'username', 'fullName', 'email', 'password', 'confirmPassword', 'expectedError'],
    ['short_username', 'ab', 'Short Name', 'short@nexabank.test', 'Secret123', 'Secret123', 'Username must be 3-20 letters, digits or underscores.'],
    ['bad_email', 'bademail', 'Bad Email', 'not-an-email', 'Secret123', 'Secret123', 'Enter a valid email address.'],
    ['weak_password', 'weakpass', 'Weak Pass', 'weak@nexabank.test', 'short', 'short', 'Password must be at least 8 characters and contain a letter and a digit.'],
    ['no_digit_password', 'nodigit', 'No Digit', 'nodigit@nexabank.test', 'onlyletters', 'onlyletters', 'Password must be at least 8 characters and contain a letter and a digit.'],
    ['mismatch', 'mismatch', 'Mis Match', 'mm@nexabank.test', 'Secret123', 'Secret124', 'Passwords do not match.'],
    ['duplicate', 'zara', 'Zara Again', 'zara2@nexabank.test', 'Secret123', 'Secret123', 'Username is already taken.'],
    ['missing_name', 'noname', '', 'noname@nexabank.test', 'Secret123', 'Secret123', 'Full name is required.'],
  ],
  Users: [
    ['key', 'username', 'password', 'fullName', 'account', 'balance', 'role'],
    ['zara', 'zara', 'Password123', 'Zara Khan', 'NEXA-0001-ZARA', '5200.00', 'customer'],
    ['ali', 'ali', 'Hunter2!', 'Ali Ahmed', 'NEXA-0002-ALI', '1800.50', 'customer'],
    ['admin', 'admin', 'Admin@2026', 'Site Admin', 'NEXA-0003-ADMIN', '99000.00', 'admin'],
  ],
  Support: [
    ['key', 'subject', 'body', 'expected', 'message'],
    ['card_query', 'Card', 'My card was declined at a shop.', 'success', 'Message sent to support.'],
    ['transfer_query', 'Transfer', 'A transfer is still pending.', 'success', 'Message sent to support.'],
    ['html_payload', 'Other', "<script>alert('xss')</script>", 'success', 'Message sent to support.'],
    ['empty_body', 'Account', '', 'failure', 'Message cannot be empty.'],
    ['no_subject', '', 'Hello there', 'failure', 'Please choose a subject.'],
  ],
  Search: [
    ['key', 'term', 'type', 'expectedCount'],
    ['salary_all', 'salary', 'all', '2'],
    ['grocery_all', 'grocery', 'all', '2'],
    ['grocery_debit', 'grocery', 'debit', '1'],
    ['grocery_credit', 'grocery', 'credit', '1'],
    ['bill_all', 'bill', 'all', '1'],
    ['case_insensitive', 'SALARY', 'all', '2'],
    ['no_match', 'casino', 'all', '0'],
  ],
};

async function generate() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'NexaBank Test Automation';
  for (const [name, rows] of Object.entries(SHEETS)) {
    const ws = wb.addWorksheet(name);
    rows.forEach((r) => ws.addRow(r));
    ws.getRow(1).font = { bold: true };
    ws.columns.forEach((c) => { c.width = 24; });
  }
  const file = path.join(__dirname, '..', 'test-data', 'test-data.xlsx');
  await wb.xlsx.writeFile(file);
  console.log(`Wrote ${file}`);
}

generate().catch((err) => { console.error(err); process.exit(1); });
