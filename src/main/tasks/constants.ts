// Keep task statuses in one place so the UI, validation, and filters stay aligned.
export const validTaskStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED'] as const;
export type TaskStatus = (typeof validTaskStatuses)[number];

export const taskStatusFilters = ['ALL', ...validTaskStatuses] as const;
export type TaskStatusFilter = (typeof taskStatusFilters)[number];

export const taskStatusLabels: Record<TaskStatusFilter, string> = {
  ALL: 'All tasks',
  PENDING: 'Pending',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
};

export const isValidTaskStatus = (status: string): status is TaskStatus =>
  validTaskStatuses.includes(status as TaskStatus);
