import { config as testConfig } from '../config';

const { I } = inject();
const backendUrl = process.env.BACKEND_URL || 'http://localhost:4000';

type CreatedTask = {
  id: number;
  title: string;
  description: string | null;
  status: string;
  dueDateTime: string;
};

let currentTask: CreatedTask | null = null;

const displayStatus = (status: string): string =>
  status
    .toLowerCase()
    .replace('_', ' ')
    .replace(/^./, value => value.toUpperCase());

export const iAmOnPage = (text: string): void => {
  const url = new URL(text, testConfig.TEST_URL);
  if (!url.searchParams.has('lng')) {
    url.searchParams.set('lng', 'en');
  }
  I.amOnPage(url.toString());
};
Given('I go to {string}', iAmOnPage);

Then('the page URL should be {string}', (url: string) => {
  I.waitInUrl(url);
});

Then('the page should include {string}', (text: string) => {
  I.waitForText(text);
});

When('I fill in the task form with valid data', () => {
  const title = `Functional task ${Date.now()}`;
  currentTask = {
    id: 0,
    title,
    description: 'Created in functional UI test',
    status: 'PENDING',
    dueDateTime: '2026-12-31T14:30:00',
  };

  I.fillField('Title', currentTask.title);
  I.fillField('Description (optional)', currentTask.description || '');
  I.click('Pending');
  I.fillField('dueDateDay', '31');
  I.fillField('dueDateMonth', '12');
  I.fillField('dueDateYear', '2026');
  I.fillField('dueTimeHour', '14');
  I.fillField('dueTimeMinute', '30');
});

When('I click the {string} button', (text: string) => {
  I.click(text);
});

Then('I should be redirected to the task list', () => {
  I.waitInUrl('/tasks');
});

Then('the page should include the new task title', () => {
  if (!currentTask) {
    throw new Error('No current task is available for this assertion.');
  }
  I.waitForText(currentTask.title);
});

Given('a task exists', async () => {
  const response = await fetch(`${backendUrl}/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: `Existing task ${Date.now()}`,
      description: 'Created via functional step',
      status: 'PENDING',
      dueDateTime: '2026-12-31T12:00:00',
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create task: ${response.status}`);
  }

  currentTask = (await response.json()) as CreatedTask;
});

Given('a task exists with status {string}', async (status: string) => {
  const normalisedStatus = status.toUpperCase().replace(' ', '_');
  const response = await fetch(`${backendUrl}/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: `Existing task ${Date.now()}`,
      description: 'Created via functional step',
      status: normalisedStatus,
      dueDateTime: '2026-12-31T12:00:00',
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create task: ${response.status}`);
  }

  currentTask = (await response.json()) as CreatedTask;
});

When('I go to the task detail page', () => {
  if (!currentTask) {
    throw new Error('No current task is available for navigation.');
  }
  iAmOnPage(`/tasks/${currentTask.id}`);
});

Then('I should see the task title, status, and due date', () => {
  if (!currentTask) {
    throw new Error('No current task is available for assertions.');
  }
  I.waitForText(currentTask.title);
  I.waitForText(displayStatus(currentTask.status));
  I.waitForText('Due date');
});

When('I update the status to {string}', () => {
  if (!currentTask) {
    throw new Error('No current task is available for status update.');
  }

  I.amOnPage(`${testConfig.TEST_URL}/tasks/${currentTask.id}/update-status`);
  I.click('Completed');
  I.click('Update status');
  currentTask.status = 'COMPLETED';
});

Then('the task status should be {string}', (status: string) => {
  if (!currentTask) {
    throw new Error('No current task is available for assertions.');
  }
  currentTask.status = status.toUpperCase().replace(' ', '_');
  I.waitForText(displayStatus(currentTask.status));
});

When('I delete the task', () => {
  if (!currentTask) {
    throw new Error('No current task is available for deletion.');
  }

  I.amOnPage(`${testConfig.TEST_URL}/tasks/${currentTask.id}/delete`);
  I.click('Delete task');
});

Then('the task should no longer appear in the list', () => {
  if (!currentTask) {
    throw new Error('No current task is available for assertions.');
  }
  I.waitInUrl('/tasks');
  I.dontSee(currentTask.title);
});

When('I submit the form without filling in required fields', () => {
  I.click('Save task');
});

Then('I should see error messages for required fields', () => {
  I.waitForText('There is a problem');
  I.waitForText('Enter a title');
  I.waitForText('Enter a due date');
});
