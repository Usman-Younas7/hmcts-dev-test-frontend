Feature: Task management

  Scenario: View the task list page
    When I go to '/tasks'
    Then the page should include 'Tasks'

  Scenario: Create a new task
    When I go to '/tasks/create'
    And I fill in the task form with valid data
    And I click the "Save task" button
    Then I should be redirected to the task list
    And the page should include the new task title

  Scenario: View a task detail
    Given a task exists
    When I go to the task detail page
    Then I should see the task title, status, and due date

  Scenario: Update a task status
    Given a task exists with status "Pending"
    When I update the status to "Completed"
    Then the task status should be "Completed"

  Scenario: Delete a task
    Given a task exists
    When I delete the task
    Then the task should no longer appear in the list

  Scenario: Form validation errors
    When I go to '/tasks/create'
    And I submit the form without filling in required fields
    Then I should see error messages for required fields
