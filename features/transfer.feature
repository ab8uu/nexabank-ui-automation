@transfer @resetdb
Feature: Fund transfer
  As a customer
  I want to send money to another NexaBank account
  So that I can pay people

  Background:
    Given I am logged in as "zara"
    And I am on the transfer page

  @smoke
  Scenario: Successful transfer updates both balances
    When I transfer "250.00" to account "NEXA-0002-ALI"
    Then I should see the success message "Transferred $250.00 to NEXA-0002-ALI."
    And the transfer page balance should be "$4,950.00"
    And the database balance of "NEXA-0002-ALI" should be 2050.50
    And the database balance of "NEXA-0001-ZARA" should be 4950.00

  @data-redis
  Scenario Outline: Data-driven transfers from Redis - <case>
    When I transfer using "<case>" from the "redis" dataset "transfer"
    Then the transfer outcome should match the dataset

    Examples:
      | case            |
      | valid_small     |
      | valid_decimal   |
      | insufficient    |
      | negative        |
      | zero            |
      | non_numeric     |
      | unknown_account |
      | own_account     |
      | missing_account |

  Scenario: Transfer appears in the recipient's history
    When I transfer "75.00" to account "NEXA-0002-ALI"
    And I log out
    And I log in as "ali"
    Then the dashboard should list a transaction "Transfer from NEXA-0001-ZARA"
    And the dashboard balance should be "$1,875.50"

  @security
  Scenario: Transfer without a CSRF token is rejected
    When a transfer request is posted without a CSRF token
    Then the response status should be 403
    And the database balance of "NEXA-0001-ZARA" should be 5200.00
