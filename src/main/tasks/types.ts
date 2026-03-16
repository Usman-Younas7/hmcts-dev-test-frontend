import type { TaskStatusFilter } from './constants';

// Shared task form types keep the routes, utilities, and validator in sync.
export type TaskFormValues = {
  title: string;
  description: string;
  status: string;
  dueDateDay: string;
  dueDateMonth: string;
  dueDateYear: string;
  dueTimeHour: string;
  dueTimeMinute: string;
};

export type TaskFormErrors = Partial<Record<'title' | 'description' | 'status' | 'dueDate' | 'dueTime', string>>;

export type ErrorItem = {
  href: string;
  text: string;
};

export type StatusFilterOption = {
  value: TaskStatusFilter;
  text: string;
  selected: boolean;
};
