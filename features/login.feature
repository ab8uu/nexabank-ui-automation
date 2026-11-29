@login
Feature: User login
  As a NexaBank customer
  I want to sign in securely
  So that I can manage my account

  Background:
    Given I am on the login page

  @smoke
  Scenario: Successful login with valid credentials
    When I log in with username "zara" and password "Password123"
    Then I should be on the "dashboard" page
    And the dashboard heading should be "Hello, Zara Khan"
    And the navigation should greet "Zara Khan"

  @smoke
  Scenario: User can log out
    When I log in with username "zara" and password "Password123"
    And I log out
    Then I should be on the "login" page
    And I should see the "Login" navigation link

  Scenario Outline: Login is rejected for invalid input (inline examples)
    When I log in with username "<username>" and password "<password>"
    Then I should see the error message "<message>"
    And I should be on the "login" page

    Examples:
      | username | password    | message                             |
      | zara     | wrong       | Invalid credentials.                |
      | nobody   | Password123 | Invalid credentials.                |
      |          | Password123 | Username and password are required. |
      | zara     |             | Username and password are required. |

  @data-excel
  Scenario Outline: Data-driven login from Excel - <case>
    When I log in using "<case>" from the "excel" dataset "Login"
    Then the login outcome should match the expected result

    Examples:
      | case                    |
      | valid_zara              |
      | valid_admin             |
      | wrong_password          |
      | empty_password          |
      | empty_username          |
      | case_sensitive_password |

  @data-db
  Scenario Outline: Data-driven login from the database - <case>
    When I log in using "<case>" from the "db" dataset "test_login_data"
    Then the login outcome should match the expected result

    Examples:
      | case           |
      | customer zara  |
      | customer ali   |
      | wrong password |
      | unknown user   |
      | sql injection  |

  @data-redis
  Scenario Outline: Data-driven login from Redis - <case>
    When I log in using "<case>" from the "redis" dataset "login"
    Then the login outcome should match the expected result

    Examples:
      | case           |
      | valid_ali      |
      | wrong_password |
      | unknown_user   |

  @security
  Scenario Outline: Protected pages redirect anonymous users to login
    When I open the "<page>" page directly
    Then I should be on the "login" page

    Examples:
      | page      |
      | dashboard |
      | transfer  |
      | search    |
      | support   |
      | inbox     |
