import type { CreateTaskData } from '../../services/taskService';
import { isValidTaskStatus } from '../constants';
import type { TaskFormErrors, TaskFormValues } from '../types';

import { format, isExists, isFuture } from 'date-fns';

type ValidatedTaskForm = {
  errors: TaskFormErrors;
  taskData?: CreateTaskData;
};

export const validateTaskStatusSelection = (
  status: string,
  requiredMessage: string,
  invalidMessage: string
): string | undefined => {
  if (!status) {
    return requiredMessage;
  }

  return isValidTaskStatus(status) ? undefined : invalidMessage;
};

const formatDueDateTime = (
  values: TaskFormValues,
  errors: TaskFormErrors,
  requireFutureDate: boolean
): string | null => {
  // Build the backend timestamp only after the split form fields pass validation.
  if (!values.dueDateDay || !values.dueDateMonth || !values.dueDateYear) {
    errors.dueDate = 'Enter a due date';
  }
  if (!values.dueTimeHour || !values.dueTimeMinute) {
    errors.dueTime = 'Enter a due time';
  }
  if (errors.dueDate || errors.dueTime) {
    return null;
  }

  const day = Number(values.dueDateDay);
  const month = Number(values.dueDateMonth);
  const year = Number(values.dueDateYear);
  const hour = Number(values.dueTimeHour);
  const minute = Number(values.dueTimeMinute);
  const hasInvalidDateParts = [day, month, year].some(Number.isNaN);
  const hasInvalidTimeParts = [hour, minute].some(Number.isNaN);
  const hasInvalidYear = values.dueDateYear.trim().length !== 4;

  if (hasInvalidDateParts || hasInvalidYear) {
    errors.dueDate = 'Enter a real due date';
  }

  if (hasInvalidTimeParts) {
    errors.dueTime = 'Enter a real due time';
  }

  if (errors.dueDate || errors.dueTime) {
    return null;
  }

  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    errors.dueTime = 'Enter a real due time';
    return null;
  }

  const dueDate = new Date(year, month - 1, day, hour, minute, 0, 0);
  if (!isExists(year, month - 1, day)) {
    errors.dueDate = 'Enter a real due date';
    return null;
  }

  if (requireFutureDate && !isFuture(dueDate)) {
    errors.dueDate = 'Due date must be in the future';
    return null;
  }

  return format(dueDate, "yyyy-MM-dd'T'HH:mm:ss");
};

const buildTaskFormResult = (values: TaskFormValues, requireFutureDate: boolean): ValidatedTaskForm => {
  const errors: TaskFormErrors = {};
  const title = values.title.trim();
  const description = values.description.trim();

  // Trim once here so both validation and the API payload use the same cleaned values.
  if (!title) {
    errors.title = 'Enter a title';
  } else if (title.length > 255) {
    errors.title = 'Title must be 255 characters or fewer';
  }

  if (description.length > 2000) {
    errors.description = 'Description must be 2,000 characters or fewer';
  }

  const statusError = validateTaskStatusSelection(values.status, 'Select a status', 'Select a valid status');
  if (statusError) {
    errors.status = statusError;
  }

  const dueDateTime = formatDueDateTime(values, errors, requireFutureDate);
  if (Object.keys(errors).length > 0 || !dueDateTime) {
    return { errors };
  }

  return {
    errors,
    taskData: {
      title,
      description: description || null,
      status: values.status,
      dueDateTime,
    },
  };
};

export const validateCreateTaskForm = (values: TaskFormValues): ValidatedTaskForm => buildTaskFormResult(values, true);

export const validateEditTaskForm = (values: TaskFormValues): ValidatedTaskForm => buildTaskFormResult(values, false);
