jest.mock('../../main/services/taskService', () => ({
  taskService: {
    getAllTasks: jest.fn(),
    getTaskById: jest.fn(),
    createTask: jest.fn(),
    updateTask: jest.fn(),
    updateTaskStatus: jest.fn(),
    deleteTask: jest.fn(),
  },
}));

import { app } from '../../main/app';
import { taskService } from '../../main/services/taskService';

import request from 'supertest';

const mockedTaskService = taskService as jest.Mocked<typeof taskService>;

describe('task routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the task list page', async () => {
    mockedTaskService.getAllTasks.mockResolvedValue([
      {
        id: 1,
        title: 'Prepare evidence bundle',
        description: 'Bundle for hearing',
        status: 'PENDING',
        dueDateTime: '2026-12-24T10:30:00',
        createdAt: '2026-12-01T09:00:00',
        updatedAt: '2026-12-01T09:00:00',
      },
    ]);

    const response = await request(app).get('/tasks');

    expect(response.status).toBe(200);
    expect(response.text).toContain('Tasks');
    expect(response.text).toContain('Prepare evidence bundle');
    expect(response.text).toContain('/tasks/1/delete?source=list');
    expect(mockedTaskService.getAllTasks).toHaveBeenCalledWith(undefined);
  });

  it('renders the task list page filtered by status', async () => {
    mockedTaskService.getAllTasks.mockResolvedValue([
      {
        id: 2,
        title: 'Completed filing',
        description: 'Filed yesterday',
        status: 'COMPLETED',
        dueDateTime: '2026-12-24T10:30:00',
        createdAt: '2026-12-01T09:00:00',
        updatedAt: '2026-12-01T09:00:00',
      },
    ]);

    const response = await request(app).get('/tasks?status=COMPLETED');

    expect(response.status).toBe(200);
    expect(response.text).toContain('Filter by status');
    expect(response.text).toContain('Completed filing');
    expect(mockedTaskService.getAllTasks).toHaveBeenCalledWith('COMPLETED');
  });

  it('renders the create task page', async () => {
    const response = await request(app).get('/tasks/create');

    expect(response.status).toBe(200);
    expect(response.text).toContain('Create a task');
    expect(response.text).toContain('Back to tasks');
    expect(response.text).toContain('href="/tasks"');
  });

  it('shows validation errors when creating an invalid task', async () => {
    const response = await request(app).post('/tasks/create').send({});

    expect(response.status).toBe(200);
    expect(response.text).toContain('There is a problem');
    expect(response.text).toContain('Enter a title');
    expect(response.text).toContain('Enter a due date');
  });

  it('shows a due time error when the submitted time is invalid', async () => {
    const futureYear = String(new Date().getFullYear() + 2);
    const response = await request(app).post('/tasks/create').send({
      title: 'Valid title',
      description: '',
      status: 'PENDING',
      dueDateDay: '14',
      dueDateMonth: '11',
      dueDateYear: futureYear,
      dueTimeHour: 'aa',
      dueTimeMinute: '30',
    });

    expect(response.status).toBe(200);
    expect(response.text).toContain('Enter a real due time');
    expect(response.text).not.toContain('Due date must be in the future');
  });

  it('shows api validation errors when creating a task', async () => {
    mockedTaskService.createTask.mockRejectedValue({
      response: {
        data: {
          fieldErrors: {
            title: 'Title is required',
          },
        },
      },
    });

    const response = await request(app).post('/tasks/create').send({
      title: 'Valid title',
      description: '',
      status: 'PENDING',
      dueDateDay: '14',
      dueDateMonth: '11',
      dueDateYear: '2026',
      dueTimeHour: '12',
      dueTimeMinute: '00',
    });

    expect(response.status).toBe(200);
    expect(response.text).toContain('Title is required');
  });

  it('renders a task detail page', async () => {
    mockedTaskService.getTaskById.mockResolvedValue({
      id: 2,
      title: 'Review submissions',
      description: 'Read all submissions',
      status: 'IN_PROGRESS',
      dueDateTime: '2026-11-14T12:00:00',
      createdAt: '2026-11-01T09:00:00',
      updatedAt: '2026-11-02T09:30:00',
    });

    const response = await request(app).get('/tasks/2');

    expect(response.status).toBe(200);
    expect(response.text).toContain('Review submissions');
    expect(response.text).toContain('In progress');
    expect(response.text).toContain('Edit task');
    expect(response.text).toContain('/tasks/2/delete?source=detail');
  });

  it('renders not found for a missing task detail', async () => {
    mockedTaskService.getTaskById.mockRejectedValue({ response: { status: 404 } });

    const response = await request(app).get('/tasks/999');

    expect(response.status).toBe(404);
  });

  it('renders the edit task page with pre-populated values', async () => {
    mockedTaskService.getTaskById.mockResolvedValue({
      id: 2,
      title: 'Review submissions',
      description: 'Read all submissions',
      status: 'IN_PROGRESS',
      dueDateTime: '2026-11-14T12:05:00',
      createdAt: '2026-11-01T09:00:00',
      updatedAt: '2026-11-02T09:30:00',
    });

    const response = await request(app).get('/tasks/2/edit');

    expect(response.status).toBe(200);
    expect(response.text).toContain('Edit task');
    expect(response.text).toContain('Review submissions');
    expect(response.text).toContain('Read all submissions');
    expect(response.text).toContain('value="14"');
    expect(response.text).toContain('value="05"');
  });

  it('shows validation errors when editing with invalid data', async () => {
    const response = await request(app).post('/tasks/2/edit').send({});

    expect(response.status).toBe(200);
    expect(response.text).toContain('There is a problem');
    expect(response.text).toContain('Enter a title');
    expect(response.text).toContain('Enter a due date');
  });

  it('renders not found when editing a missing task', async () => {
    mockedTaskService.getTaskById.mockRejectedValue({ response: { status: 404 } });

    const response = await request(app).get('/tasks/2/edit');

    expect(response.status).toBe(404);
  });

  it('shows api validation errors when editing a task', async () => {
    mockedTaskService.updateTask.mockRejectedValue({
      response: {
        data: {
          fieldErrors: {
            dueDateTime: 'Due date must be in the future',
          },
        },
      },
    });

    const response = await request(app).post('/tasks/3/edit').send({
      title: 'Updated task',
      description: 'Updated description',
      status: 'COMPLETED',
      dueDateDay: '14',
      dueDateMonth: '11',
      dueDateYear: '2026',
      dueTimeHour: '12',
      dueTimeMinute: '00',
    });

    expect(response.status).toBe(200);
    expect(response.text).toContain('Due date must be in the future');
  });

  it('updates a task and redirects to the detail page', async () => {
    mockedTaskService.updateTask.mockResolvedValue({
      id: 3,
      title: 'Updated task',
      description: 'Updated description',
      status: 'COMPLETED',
      dueDateTime: '2026-11-14T12:00:00',
      createdAt: '2026-11-01T09:00:00',
      updatedAt: '2026-11-02T09:30:00',
    });

    const response = await request(app).post('/tasks/3/edit').send({
      title: 'Updated task',
      description: 'Updated description',
      status: 'COMPLETED',
      dueDateDay: '14',
      dueDateMonth: '11',
      dueDateYear: '2026',
      dueTimeHour: '12',
      dueTimeMinute: '00',
    });

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/tasks/3');
    expect(mockedTaskService.updateTask).toHaveBeenCalledWith(3, {
      title: 'Updated task',
      description: 'Updated description',
      status: 'COMPLETED',
      dueDateTime: '2026-11-14T12:00:00',
    });
  });

  it('updates a task status', async () => {
    mockedTaskService.updateTaskStatus.mockResolvedValue({
      id: 3,
      title: 'Submit update',
      description: null,
      status: 'COMPLETED',
      dueDateTime: '2026-11-14T12:00:00',
      createdAt: '2026-11-01T09:00:00',
      updatedAt: '2026-11-02T09:30:00',
    });

    const response = await request(app).post('/tasks/3/update-status').send({ status: 'COMPLETED' });

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/tasks/3');
    expect(mockedTaskService.updateTaskStatus).toHaveBeenCalledWith(3, { status: 'COMPLETED' });
  });

  it('renders the update status page', async () => {
    mockedTaskService.getTaskById.mockResolvedValue({
      id: 3,
      title: 'Submit update',
      description: null,
      status: 'PENDING',
      dueDateTime: '2026-11-14T12:00:00',
      createdAt: '2026-11-01T09:00:00',
      updatedAt: '2026-11-02T09:30:00',
    });

    const response = await request(app).get('/tasks/3/update-status');

    expect(response.status).toBe(200);
    expect(response.text).toContain('Update task status');
  });

  it('renders not found for a missing update status page', async () => {
    mockedTaskService.getTaskById.mockRejectedValue({ response: { status: 404 } });

    const response = await request(app).get('/tasks/3/update-status');

    expect(response.status).toBe(404);
  });

  it('shows validation errors when updating task status with no selection', async () => {
    mockedTaskService.getTaskById.mockResolvedValue({
      id: 3,
      title: 'Submit update',
      description: null,
      status: 'PENDING',
      dueDateTime: '2026-11-14T12:00:00',
      createdAt: '2026-11-01T09:00:00',
      updatedAt: '2026-11-02T09:30:00',
    });

    const response = await request(app).post('/tasks/3/update-status').send({});

    expect(response.status).toBe(200);
    expect(response.text).toContain('Select a status');
  });

  it('shows api errors when updating task status', async () => {
    mockedTaskService.updateTaskStatus.mockRejectedValue({
      response: {
        data: {
          error: 'Invalid status transition',
        },
      },
    });
    mockedTaskService.getTaskById.mockResolvedValue({
      id: 3,
      title: 'Submit update',
      description: null,
      status: 'PENDING',
      dueDateTime: '2026-11-14T12:00:00',
      createdAt: '2026-11-01T09:00:00',
      updatedAt: '2026-11-02T09:30:00',
    });

    const response = await request(app).post('/tasks/3/update-status').send({ status: 'COMPLETED' });

    expect(response.status).toBe(200);
    expect(response.text).toContain('Invalid status transition');
  });

  it('renders not found when updating status for a missing task', async () => {
    mockedTaskService.updateTaskStatus.mockRejectedValue({ response: { status: 404 } });

    const response = await request(app).post('/tasks/3/update-status').send({ status: 'COMPLETED' });

    expect(response.status).toBe(404);
  });

  it('renders the delete confirmation page', async () => {
    mockedTaskService.getTaskById.mockResolvedValue({
      id: 4,
      title: 'Delete me',
      description: null,
      status: 'PENDING',
      dueDateTime: '2026-11-14T12:00:00',
      createdAt: '2026-11-01T09:00:00',
      updatedAt: '2026-11-02T09:30:00',
    });

    const response = await request(app).get('/tasks/4/delete');

    expect(response.status).toBe(200);
    expect(response.text).toContain('Are you sure you want to delete this task?');
    expect(response.text).toContain('Back to tasks');
    expect(response.text).toContain('href="/tasks"');
  });

  it('renders the delete confirmation page with a back link to the task detail page', async () => {
    mockedTaskService.getTaskById.mockResolvedValue({
      id: 4,
      title: 'Delete me',
      description: null,
      status: 'PENDING',
      dueDateTime: '2026-11-14T12:00:00',
      createdAt: '2026-11-01T09:00:00',
      updatedAt: '2026-11-02T09:30:00',
    });

    const response = await request(app).get('/tasks/4/delete?source=detail');

    expect(response.status).toBe(200);
    expect(response.text).toContain('Are you sure you want to delete this task?');
    expect(response.text).toContain('href="/tasks/4"');
    expect(response.text).not.toContain('Back to tasks');
  });

  it('renders not found when deleting a missing task', async () => {
    mockedTaskService.getTaskById.mockRejectedValue({ response: { status: 404 } });

    const response = await request(app).get('/tasks/4/delete');

    expect(response.status).toBe(404);
  });

  it('deletes a task', async () => {
    mockedTaskService.deleteTask.mockResolvedValue();

    const response = await request(app).post('/tasks/4/delete');

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/tasks');
    expect(mockedTaskService.deleteTask).toHaveBeenCalledWith(4);
  });

  it('renders not found when deleting a missing task on submit', async () => {
    mockedTaskService.deleteTask.mockRejectedValue({ response: { status: 404 } });

    const response = await request(app).post('/tasks/4/delete');

    expect(response.status).toBe(404);
  });
});
