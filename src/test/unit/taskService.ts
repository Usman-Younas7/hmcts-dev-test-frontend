import { taskService } from '../../main/services/taskService';

import axios from 'axios';

jest.mock('axios');

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('taskService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch all tasks', async () => {
    mockedAxios.get.mockResolvedValue({ data: [{ id: 1, title: 'Test task' }] });

    const tasks = await taskService.getAllTasks();

    expect(mockedAxios.get).toHaveBeenCalledWith('http://localhost:4000/tasks');
    expect(tasks).toHaveLength(1);
    expect(tasks[0].title).toBe('Test task');
  });

  it('should fetch tasks filtered by status', async () => {
    mockedAxios.get.mockResolvedValue({ data: [{ id: 2, title: 'Completed task' }] });

    const tasks = await taskService.getAllTasks('COMPLETED');

    expect(mockedAxios.get).toHaveBeenCalledWith('http://localhost:4000/tasks?status=COMPLETED');
    expect(tasks).toHaveLength(1);
    expect(tasks[0].title).toBe('Completed task');
  });

  it('should fetch a task by id', async () => {
    mockedAxios.get.mockResolvedValue({ data: { id: 5, title: 'Detail task' } });

    const task = await taskService.getTaskById(5);

    expect(mockedAxios.get).toHaveBeenCalledWith('http://localhost:4000/tasks/5');
    expect(task.id).toBe(5);
  });

  it('should create a task', async () => {
    mockedAxios.post.mockResolvedValue({ data: { id: 9, title: 'Created task' } });

    const task = await taskService.createTask({
      title: 'Created task',
      description: 'Description',
      status: 'PENDING',
      dueDateTime: '2026-12-31T23:59:00',
    });

    expect(mockedAxios.post).toHaveBeenCalledWith('http://localhost:4000/tasks', {
      title: 'Created task',
      description: 'Description',
      status: 'PENDING',
      dueDateTime: '2026-12-31T23:59:00',
    });
    expect(task.id).toBe(9);
  });

  it('should update a task status', async () => {
    mockedAxios.put.mockResolvedValue({ data: { id: 3, status: 'COMPLETED' } });

    const task = await taskService.updateTaskStatus(3, { status: 'COMPLETED' });

    expect(mockedAxios.put).toHaveBeenCalledWith('http://localhost:4000/tasks/3/status', {
      status: 'COMPLETED',
    });
    expect(task.status).toBe('COMPLETED');
  });

  it('should delete a task', async () => {
    mockedAxios.delete.mockResolvedValue({ data: undefined });

    await taskService.deleteTask(4);

    expect(mockedAxios.delete).toHaveBeenCalledWith('http://localhost:4000/tasks/4');
  });

  it('should update a task', async () => {
    mockedAxios.put.mockResolvedValue({ data: { id: 6, title: 'Updated task' } });

    const task = await taskService.updateTask(6, {
      title: 'Updated task',
      description: 'Updated description',
      status: 'IN_PROGRESS',
      dueDateTime: '2025-12-31T23:59:00',
    });

    expect(mockedAxios.put).toHaveBeenCalledWith('http://localhost:4000/tasks/6', {
      title: 'Updated task',
      description: 'Updated description',
      status: 'IN_PROGRESS',
      dueDateTime: '2025-12-31T23:59:00',
    });
    expect(task.id).toBe(6);
  });
});
