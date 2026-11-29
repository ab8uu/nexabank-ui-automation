@navigation
Feature: Navigation and dashboard
  As a signed-in user
  I want consistent navigation
  So that I can reach every feature available to my role

  Scenario Outline: Navigation links depend on the user's role - <user>
    Given I am logged in as "<user>"
    Then I should see the navigation links "Dashboard, Transfer, Search, Support, Logout"
    And the "Admin Inbox" navigation link visibility should be "<inbox>"

    Examples:
      | user  | inbox   |
      | zara  | hidden  |
      | ali   | hidden  |
      | admin | visible |

  Scenario Outline: Each navigation link opens its page - <link>
    Given I am logged in as "zara"
    When I click the "<link>" navigation link
    Then I should be on the "<page>" page
    And the page title should contain "<title>"

    Examples:
      | link      | page      | title     |
      | Transfer  | transfer  | Transfer  |
      | Search    | search    | Search    |
      | Support   | support   | Support   |
      | Dashboard | dashboard | Dashboard |

  @data-excel
  Scenario Outline: Dashboard shows the right account details - <user>
    Given I am logged in as "<user>"
    Then the dashboard should show the account number and balance for "<user>"

    Examples:
      | user  |
      | zara  |
      | ali   |
      | admin |

  @security
  Scenario: Welcome message from the URL fragment is shown as plain text
    Given I am logged in as "zara"
    When I open the dashboard with the fragment "<b>Hi</b>"
    Then the welcome message should read "<b>Hi</b>"
