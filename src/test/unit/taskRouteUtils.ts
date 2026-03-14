import {
  createStatusFilterOptions,
  getStatusFilter,
  getTaskFormValues,
  getTaskIdFromRequest,
  getTasksEmptyStateMessage,
  isNotFoundError,
  mapApiErrors,
  parseTaskId,
  parseTaskToFormValues,
  renderCreateTask,
  renderEditTask,
  renderUpdateStatus,
  toText,
} from '../../main/tasks/utils/taskRouteUtils';

describe('taskRouteUtils', () => {
  test('normalises text values from request bodies', () => {
    expect(toText('value')).toBe('value');
    expect(toText(undefined)).toBe('');
    expect(
      getTaskFormValues({
        title: 'Title',
        description: 'Description',
        status: 'PENDING',
        dueDateDay: '1',
        dueDateMonth: '2',
        dueDateYear: '2026',
        dueTimeHour: '14',
        dueTimeMinute: '30',
      })
    ).toEqual({
      title: 'Title',
      description: 'Description',
      status: 'PENDING',
      dueDateDay: '1',
      dueDateMonth: '2',
      dueDateYear: '2026',
      dueTimeHour: '14',
      dueTimeMinute: '30',
    });
  });

  test('renders create and edit forms with error summaries', () => {
    const res = { render: jest.fn() };
    const values = {
      title: 'Task',
      description: '',
      status: 'PENDING',
      dueDateDay: '1',
      dueDateMonth: '2',
      dueDateYear: '2026',
      dueTimeHour: '14',
      dueTimeMinute: '30',
    };
    const errors = {
      title: 'Enter a title',
      dueDate: 'Enter a due date',
    };

    renderCreateTask(res as never, values, errors);
    renderEditTask(res as never, { id: 4 }, values, errors);

    expect(res.render).toHaveBeenNthCalledWith(1, 'tasks/create', {
      values,
      errors,
      errorList: [
        { href: '#title', text: 'Enter a title' },
        { href: '#dueDateDay', text: 'Enter a due date' },
      ],
    });
    expect(res.render).toHaveBeenNthCalledWith(2, 'tasks/edit', {
      task: { id: 4 },
      values,
      errors,
      errorList: [
        { href: '#title', text: 'Enter a title' },
        { href: '#dueDateDay', text: 'Enter a due date' },
      ],
    });
  });

  test('renders the update status form with status-specific errors', () => {
    const res = { render: jest.fn() };
    const task = {
      id: 4,
      title: 'Task',
      description: null,
      status: 'PENDING',
      dueDateTime: '2026-11-14T12:05:00',
      createdAt: '2026-11-01T09:00:00',
      updatedAt: '2026-11-02T09:30:00',
    };

    renderUpdateStatus(res as never, task, 'COMPLETED', 'Select a status');

    expect(res.render).toHaveBeenCalledWith('tasks/update-status', {
      task,
      selectedStatus: 'COMPLETED',
      errors: { status: 'Select a status' },
      errorList: [{ href: '#status', text: 'Select a status' }],
    });
  });

  test('parses task ids and renders not found for invalid ids', () => {
    expect(parseTaskId('12')).toBe(12);
    expect(parseTaskId('0')).toBeNull();
    expect(parseTaskId('abc')).toBeNull();

    const res = {
      status: jest.fn().mockReturnThis(),
      render: jest.fn(),
    };
    const req = { params: { id: 'abc' } };

    expect(getTaskIdFromRequest(req as never, res as never)).toBeNull();
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.render).toHaveBeenCalledWith('not-found');
  });

  test('derives status filter options and empty state copy', () => {
    expect(getStatusFilter('completed')).toBe('COMPLETED');
    expect(getStatusFilter('bogus')).toBe('ALL');
    expect(createStatusFilterOptions('COMPLETED')).toContainEqual({
      value: 'COMPLETED',
      text: 'Completed',
      selected: true,
    });
    expect(getTasksEmptyStateMessage('ALL')).toBe('There are no tasks yet.');
    expect(getTasksEmptyStateMessage('PENDING')).toBe('There are no tasks matching this filter.');
  });

  test('maps api validation errors to form errors and detects not found responses', () => {
    expect(
      mapApiErrors({
        response: {
          data: {
            fieldErrors: {
              title: 'Title is required',
              description: 'Description is too long',
              status: 'Status is required',
              dueDateTime: 'Due date is required',
            },
          },
        },
      })
    ).toEqual({
      title: 'Title is required',
      description: 'Description is too long',
      status: 'Status is required',
      dueDate: 'Due date is required',
    });
    expect(mapApiErrors({ response: { data: {} } })).toEqual({});
    expect(isNotFoundError({ response: { status: 404 } })).toBe(true);
    expect(isNotFoundError({ response: { status: 500 } })).toBe(false);
  });

  test('parses a task response into form values', () => {
    expect(
      parseTaskToFormValues({
        id: 2,
        title: 'Review submissions',
        description: 'Read all submissions',
        status: 'IN_PROGRESS',
        dueDateTime: '2026-11-14T12:05:00',
        createdAt: '2026-11-01T09:00:00',
        updatedAt: '2026-11-02T09:30:00',
      })
    ).toEqual({
      title: 'Review submissions',
      description: 'Read all submissions',
      status: 'IN_PROGRESS',
      dueDateDay: '14',
      dueDateMonth: '11',
      dueDateYear: '2026',
      dueTimeHour: '12',
      dueTimeMinute: '05',
    });
  });
});
