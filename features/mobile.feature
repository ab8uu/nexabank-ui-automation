@mobile
Feature: Mobile experience
  As a customer on my phone
  I want NexaBank to work on a small screen
  So that I can bank on the go

  @device:Pixel_7 @smoke
  Scenario: Log in on an Android phone
    Given I am on the login page
    When I log in with username "zara" and password "Password123"
    Then the dashboard heading should be "Hello, Zara Khan"
    And the page should fit the screen width

  @device:iPhone_13
  Scenario: Log in on an iPhone
    Given I am on the login page
    When I log in with username "ali" and password "Hunter2!"
    Then the dashboard heading should be "Hello, Ali Ahmed"
    And the page should fit the screen width

  @device:Pixel_7
  Scenario Outline: Navigate on a phone - <link>
    Given I am logged in as "zara"
    When I click the "<link>" navigation link
    Then I should be on the "<page>" page
    And the page should fit the screen width

    Examples:
      | link     | page     |
      | Transfer | transfer |
      | Search   | search   |
      | Support  | support  |

  @device:iPhone_13 @resetdb
  Scenario: Transfer money on a phone
    Given I am logged in as "zara"
    And I am on the transfer page
    When I transfer "20.00" to account "NEXA-0002-ALI"
    Then I should see the success message "Transferred $20.00 to NEXA-0002-ALI."
    And the database balance of "NEXA-0002-ALI" should be 1820.50

  @device:Pixel_7
  Scenario: Search transactions on a phone
    Given I am logged in as "zara"
    And I am on the search page
    When I search for "grocery"
    Then I should see 2 search results
