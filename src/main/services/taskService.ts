import axios from 'axios';
import config from 'config';

// The frontend talks to the backend through this small wrapper rather than scattering URLs in routes.
const BACKEND_URL = process.env.BACKEND_URL || config.get<string>('backendUrl');

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  dueDateTime: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskData {
  title: string;
  description?: string | null;
  status: string;
  dueDateTime: string;
}

export interface UpdateTaskData {
  title: string;
  description?: string | null;
  status: string;
  dueDateTime: string;
}

export interface UpdateStatusData {
  status: string;
}

export const taskService = {
  // List and filter both use the same endpoint; the query string is only added when needed.
  async getAllTasks(status?: string): Promise<Task[]> {
    const query = status ? `?${new URLSearchParams({ status }).toString()}` : '';
    const response = await axios.get<Task[]>(`${BACKEND_URL}/tasks${query}`);
    return response.data;
  },

  async getTaskById(id: number): Promise<Task> {
    const response = await axios.get<Task>(`${BACKEND_URL}/tasks/${id}`);
    return response.data;
  },

  async createTask(data: CreateTaskData): Promise<Task> {
    const response = await axios.post<Task>(`${BACKEND_URL}/tasks`, data);
    return response.data;
  },

  async updateTask(id: number, data: UpdateTaskData): Promise<Task> {
    const response = await axios.put<Task>(`${BACKEND_URL}/tasks/${id}`, data);
    return response.data;
  },

  async updateTaskStatus(id: number, data: UpdateStatusData): Promise<Task> {
    const response = await axios.put<Task>(`${BACKEND_URL}/tasks/${id}/status`, data);
    return response.data;
  },

  async deleteTask(id: number): Promise<void> {
    await axios.delete(`${BACKEND_URL}/tasks/${id}`);
  },
};
