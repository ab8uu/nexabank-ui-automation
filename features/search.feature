@search
Feature: Transaction search
  As a logged-in customer
  I want to search my transactions
  So that I can find specific payments quickly

  Background:
    Given I am logged in as "zara"
    And I am on the search page

  @smoke
  Scenario: Search returns matching transactions
    When I search for "salary"
    Then I should see 2 search results
    And every result description should contain "salary"

  Scenario Outline: Filter search results by type (inline examples)
    When I search for "<term>" with type "<type>"
    Then I should see <count> search results
    And every result type should be "<type>"

    Examples:
      | term    | type   | count |
      | grocery | debit  | 1     |
      | grocery | credit | 1     |
      | salary  | credit | 2     |

  @data-excel
  Scenario Outline: Data-driven search from Excel - <case>
    When I search using "<case>" from the "excel" dataset "Search"
    Then the number of search results should match the dataset

    Examples:
      | case             |
      | salary_all       |
      | grocery_all      |
      | grocery_debit    |
      | grocery_credit   |
      | bill_all         |
      | case_insensitive |
      | no_match         |

  @data-db
  Scenario: Search results match the database
    When I search for "grocery"
    Then the search results should match the database rows for "zara" containing "grocery"

  Scenario: Search with no matches shows an empty state
    When I search for "casino"
    Then I should see the no results message

  Scenario: Customers only see their own transactions
    When I search for "Freelance"
    Then I should see the no results message

  @security
  Scenario: Search term is rendered as text, not HTML
    When I search for "<img src=x onerror=alert(1)>"
    Then the search term should be displayed literally as "<img src=x onerror=alert(1)>"
    And no dialog should have been opened
