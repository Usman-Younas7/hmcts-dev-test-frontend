import type { Task } from '../../services/taskService';
import { type TaskStatusFilter, taskStatusFilters, taskStatusLabels } from '../constants';
import type { ErrorItem, StatusFilterOption, TaskFormErrors, TaskFormValues } from '../types';

import { format, parseISO } from 'date-fns';
import type { Request, Response } from 'express';

export const toText = (value: unknown): string => (typeof value === 'string' ? value : '');

// Normalise raw form input so validators can work with predictable strings.
export const getTaskFormValues = (body: Request['body']): TaskFormValues => ({
  title: toText(body.title),
  description: toText(body.description),
  status: toText(body.status),
  dueDateDay: toText(body.dueDateDay),
  dueDateMonth: toText(body.dueDateMonth),
  dueDateYear: toText(body.dueDateYear),
  dueTimeHour: toText(body.dueTimeHour),
  dueTimeMinute: toText(body.dueTimeMinute),
});

const createErrorList = (errors: TaskFormErrors): ErrorItem[] => {
  const items: ErrorItem[] = [];
  if (errors.title) {
    items.push({ href: '#title', text: errors.title });
  }
  if (errors.description) {
    items.push({ href: '#description', text: errors.description });
  }
  if (errors.status) {
    items.push({ href: '#status', text: errors.status });
  }
  if (errors.dueDate) {
    items.push({ href: '#dueDateDay', text: errors.dueDate });
  }
  if (errors.dueTime) {
    items.push({ href: '#dueTimeHour', text: errors.dueTime });
  }
  return items;
};

const createStatusErrorList = (statusError?: string): ErrorItem[] =>
  statusError ? [{ href: '#status', text: statusError }] : [];

export const renderCreateTask = (res: Response, values: TaskFormValues, errors: TaskFormErrors = {}): void => {
  res.render('tasks/create', {
    values,
    errors,
    errorList: createErrorList(errors),
  });
};

export const renderEditTask = (
  res: Response,
  task: Pick<Task, 'id'>,
  values: TaskFormValues,
  errors: TaskFormErrors = {}
): void => {
  res.render('tasks/edit', {
    task,
    values,
    errors,
    errorList: createErrorList(errors),
  });
};

export const renderUpdateStatus = (res: Response, task: Task, selectedStatus: string, statusError?: string): void => {
  res.render('tasks/update-status', {
    task,
    selectedStatus,
    errors: { status: statusError },
    errorList: createStatusErrorList(statusError),
  });
};

export const parseTaskId = (idParam: string): number | null => {
  const id = Number(idParam);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export const getTaskIdFromRequest = (req: Request, res: Response): number | null => {
  const id = parseTaskId(req.params.id);
  if (!id) {
    res.status(404).render('not-found');
    return null;
  }

  return id;
};

const isValidStatusFilter = (status: string): status is TaskStatusFilter =>
  taskStatusFilters.includes(status as TaskStatusFilter);

export const getStatusFilter = (status: unknown): TaskStatusFilter => {
  // Invalid query values quietly fall back to ALL rather than breaking the list page.
  const selectedStatus = toText(status).trim().toUpperCase();
  return isValidStatusFilter(selectedStatus) ? selectedStatus : 'ALL';
};

export const createStatusFilterOptions = (selectedStatus: TaskStatusFilter): StatusFilterOption[] =>
  taskStatusFilters.map(status => ({
    value: status,
    text: taskStatusLabels[status],
    selected: selectedStatus === status,
  }));

export const parseTaskToFormValues = (task: Task): TaskFormValues => {
  // The edit form uses split date/time inputs, so the ISO timestamp is unpacked here.
  const dueDate = parseISO(task.dueDateTime);
  return {
    title: task.title,
    description: task.description || '',
    status: task.status,
    dueDateDay: format(dueDate, 'd'),
    dueDateMonth: format(dueDate, 'M'),
    dueDateYear: format(dueDate, 'yyyy'),
    dueTimeHour: format(dueDate, 'H'),
    dueTimeMinute: format(dueDate, 'mm'),
  };
};

export const getTasksEmptyStateMessage = (selectedStatus: TaskStatusFilter): string =>
  selectedStatus === 'ALL' ? 'There are no tasks yet.' : 'There are no tasks matching this filter.';

export const mapApiErrors = (error: unknown): TaskFormErrors => {
  const fieldErrors = (error as { response?: { data?: { fieldErrors?: Record<string, string> } } }).response?.data
    ?.fieldErrors;
  if (!fieldErrors) {
    return {};
  }

  // Backend field names do not always match frontend field groups exactly.
  const errors: TaskFormErrors = {};
  if (fieldErrors.title) {
    errors.title = fieldErrors.title;
  }
  if (fieldErrors.description) {
    errors.description = fieldErrors.description;
  }
  if (fieldErrors.status) {
    errors.status = fieldErrors.status;
  }
  if (fieldErrors.dueDateTime) {
    errors.dueDate = fieldErrors.dueDateTime;
  }
  return errors;
};

export const isNotFoundError = (error: unknown): boolean =>
  (error as { response?: { status?: number } }).response?.status === 404;
