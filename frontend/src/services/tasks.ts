import apiClient from '../lib/api';
import type { TaskData } from '../lib/validations';

export interface Task {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  status: 'pending' | 'in-progress' | 'completed';
  dueDate: string | null;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskResponse {
  task: Task;
}

export interface TasksResponse {
  tasks: Task[];
}

export class TaskService {
  static async getTasks(): Promise<Task[]> {
    const response = await apiClient.get<TasksResponse>('/tasks');
    return response.data.tasks;
  }

  static async getTask(id: number): Promise<Task> {
    const response = await apiClient.get<TaskResponse>(`/tasks/${id}`);
    return response.data.task;
  }

  static async createTask(data: TaskData): Promise<Task> {
    const response = await apiClient.post<TaskResponse>('/tasks', data);
    return response.data.task;
  }

  static async updateTask(id: number, data: TaskData): Promise<Task> {
    const response = await apiClient.put<TaskResponse>(`/tasks/${id}`, data);
    return response.data.task;
  }

  static async deleteTask(id: number): Promise<{ message: string }> {
    const response = await apiClient.delete(`/tasks/${id}`);
    return response.data;
  }
}