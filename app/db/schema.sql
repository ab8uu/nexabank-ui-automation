-- ===========================================================================
-- NexaBank (System Under Test) -- schema + seed data.
-- Re-runnable: drops and recreates the database, so it doubles as the
-- "reset to known state" step before a test run.
--   mysql -u root -proot < app/db/schema.sql
-- Demo accounts:  zara / Password123   ali / Hunter2!   admin / Admin@2026
-- ===========================================================================

DROP DATABASE IF EXISTS nexabank_st;
CREATE DATABASE nexabank_st CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nexabank_st;

CREATE TABLE users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(100) NOT NULL,
    role          ENUM('customer','admin') NOT NULL DEFAULT 'customer'
);

CREATE TABLE accounts (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    user_id        INT NOT NULL,
    account_number VARCHAR(20) NOT NULL UNIQUE,
    balance        DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE transactions (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    account_id  INT NOT NULL,
    description VARCHAR(200) NOT NULL,
    amount      DECIMAL(12,2) NOT NULL,
    type        ENUM('credit','debit') NOT NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id)
);

CREATE TABLE messages (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT NOT NULL,
    author_name VARCHAR(100) NOT NULL,
    subject     VARCHAR(30)  NOT NULL DEFAULT 'Other',
    body        TEXT NOT NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Test-data table: the framework's DatabaseDataSource reads login cases from here.
CREATE TABLE test_login_data (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    case_name   VARCHAR(60)  NOT NULL,
    username    VARCHAR(50)  NOT NULL,
    password    VARCHAR(100) NOT NULL,
    expected    ENUM('success','failure') NOT NULL,
    message     VARCHAR(200) NOT NULL
);

INSERT INTO users (username, password_hash, full_name, email, role) VALUES
('zara',  '$2y$10$YvCgn1hYrLxtJ.QRgIX.1.60dT/VzkxlVfqtaOEuHuBlwtxDemFhi', 'Zara Khan',  'zara@nexabank.test',  'customer'),
('ali',   '$2y$10$MvKz2/k6x1pFUxq9kEbNwOz4aG9IbCKPlxWVf1TD8JYjvRPB4R.1O', 'Ali Ahmed',  'ali@nexabank.test',   'customer'),
('admin', '$2y$10$xQcDlhPSXW87FaksvIk5hOuIjLh0ScweXdvX.dJm8hOO87RDf55NS', 'Site Admin', 'admin@nexabank.test', 'admin');

INSERT INTO accounts (user_id, account_number, balance) VALUES
(1, 'NEXA-0001-ZARA',  5200.00),
(2, 'NEXA-0002-ALI',   1800.50),
(3, 'NEXA-0003-ADMIN', 99000.00);

INSERT INTO transactions (account_id, description, amount, type, created_at) VALUES
(1, 'Salary credit - October', 4200.00, 'credit', '2026-10-01 09:00:00'),
(1, 'Grocery store purchase',    85.40, 'debit',  '2026-10-03 18:20:00'),
(1, 'Electricity bill',         120.00, 'debit',  '2026-10-05 11:45:00'),
(1, 'Salary credit - November', 4200.00, 'credit', '2026-11-01 09:00:00'),
(1, 'Grocery store refund',      12.50, 'credit', '2026-11-04 16:10:00'),
(2, 'Freelance payment',       1500.00, 'credit', '2026-10-10 14:00:00'),
(2, 'Coffee shop',                6.75, 'debit',  '2026-10-11 08:30:00'),
(3, 'Interbank settlement',   50000.00, 'credit', '2026-10-15 12:00:00');

INSERT INTO messages (user_id, author_name, subject, body) VALUES
(1, 'Zara Khan', 'Card',    'Hi, when will my new debit card arrive?'),
(2, 'Ali Ahmed', 'Account', 'Please update my registered phone number.');

INSERT INTO test_login_data (case_name, username, password, expected, message) VALUES
('customer zara',      'zara',  'Password123', 'success', 'Hello, Zara Khan'),
('customer ali',       'ali',   'Hunter2!',    'success', 'Hello, Ali Ahmed'),
('wrong password',     'zara',  'nope',        'failure', 'Invalid credentials.'),
('unknown user',       'ghost', 'Password123', 'failure', 'Invalid credentials.'),
('sql injection',      ''' OR ''1''=''1'' -- ', 'x', 'failure', 'Invalid credentials.');
