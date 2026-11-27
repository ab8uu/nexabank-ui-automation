@registration @resetdb
Feature: Customer registration
  As a new visitor
  I want to open a NexaBank account online
  So that I can start banking without visiting a branch

  Background:
    Given I am on the register page

  @smoke
  Scenario: Register a new account and sign in with it
    When I register with the following details:
      | username        | newuser1             |
      | fullName        | New User             |
      | email           | newuser1@example.com |
      | password        | Secret123            |
      | confirmPassword | Secret123            |
    Then I should be on the "login" page
    And I should see the success message "Account created. Please sign in."
    When I log in with username "newuser1" and password "Secret123"
    Then the dashboard heading should be "Hello, New User"
    And the dashboard balance should be "$100.00"
    And the database should contain a user "newuser1" with email "newuser1@example.com"

  @data-excel
  Scenario Outline: Registration validation from Excel - <case>
    When I register using "<case>" from the "excel" dataset "Registration"
    Then I should stay on the "register" page
    And I should see the validation error from the dataset

    Examples:
      | case              |
      | short_username    |
      | bad_email         |
      | weak_password     |
      | no_digit_password |
      | mismatch          |
      | duplicate         |
      | missing_name      |

  Scenario: Valid fields are kept after a validation error
    When I register with the following details:
      | username        | keepme           |
      | fullName        | Keep Me          |
      | email           | keep@example.com |
      | password        | Secret123        |
      | confirmPassword | Different1       |
    Then I should see the validation error "Passwords do not match."
    And the registration form should still contain username "keepme" and email "keep@example.com"
