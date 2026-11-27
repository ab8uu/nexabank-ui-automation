@support @resetdb
Feature: Support messages
  As a customer
  I want to contact support
  So that staff can help me with my account

  @data-excel
  Scenario Outline: Submit the support form - <case>
    Given I am logged in as "ali"
    And I am on the support page
    When I submit a support message using "<case>" from the "excel" dataset "Support"
    Then the support outcome should match the dataset

    Examples:
      | case           |
      | card_query     |
      | transfer_query |
      | html_payload   |
      | empty_body     |
      | no_subject     |

  @smoke
  Scenario: Admin sees a customer's message in the inbox
    Given I am logged in as "ali"
    And I am on the support page
    When I send a support message with subject "Card" and body "Please block my lost card."
    And I log out
    And I log in as "admin"
    And I open the "inbox" page directly
    Then the inbox should contain the message "Please block my lost card."

  @security
  Scenario: Customers cannot open the admin inbox
    Given I am logged in as "zara"
    When I open the "inbox" page directly
    Then I should see the forbidden page
    And I should not see the "Admin Inbox" navigation link
