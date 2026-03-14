Feature: Initial Functional test

    Scenario: The home page redirects to the task list
        When I go to '/'
        Then the page URL should be '/tasks'
        And the page should include 'Tasks'
