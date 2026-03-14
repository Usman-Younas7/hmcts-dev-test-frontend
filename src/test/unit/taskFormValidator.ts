import {
  validateCreateTaskForm,
  validateEditTaskForm,
  validateTaskStatusSelection,
} from '../../main/tasks/validators/taskFormValidator';

describe('taskFormValidator', () => {
  test('returns sanitised task data for a valid form', () => {
    const futureYear = String(new Date().getFullYear() + 2);
    const { errors, taskData } = validateCreateTaskForm({
      title: '  Prepare witness statement  ',
      description: '  Draft and review  ',
      status: 'PENDING',
      dueDateDay: '27',
      dueDateMonth: '3',
      dueDateYear: futureYear,
      dueTimeHour: '14',
      dueTimeMinute: '30',
    });

    expect(errors).toEqual({});
    expect(taskData).toEqual({
      title: 'Prepare witness statement',
      description: 'Draft and review',
      status: 'PENDING',
      dueDateTime: `${futureYear}-03-27T14:30:00`,
    });
  });

  test('returns validation errors for an invalid date and status', () => {
    const { errors, taskData } = validateCreateTaskForm({
      title: 'Task',
      description: '',
      status: 'INVALID',
      dueDateDay: '31',
      dueDateMonth: '2',
      dueDateYear: '2027',
      dueTimeHour: '14',
      dueTimeMinute: '30',
    });

    expect(taskData).toBeUndefined();
    expect(errors.status).toBe('Select a valid status');
    expect(errors.dueDate).toBe('Enter a real due date');
  });

  test('returns a due time error when the time is not numeric', () => {
    const futureYear = String(new Date().getFullYear() + 2);
    const { errors, taskData } = validateCreateTaskForm({
      title: 'Task',
      description: '',
      status: 'PENDING',
      dueDateDay: '27',
      dueDateMonth: '3',
      dueDateYear: futureYear,
      dueTimeHour: 'aa',
      dueTimeMinute: '30',
    });

    expect(taskData).toBeUndefined();
    expect(errors.dueDate).toBeUndefined();
    expect(errors.dueTime).toBe('Enter a real due time');
  });

  test('validates status selection consistently', () => {
    expect(validateTaskStatusSelection('', 'Select a status', 'Select a valid status')).toBe('Select a status');
    expect(validateTaskStatusSelection('PENDING', 'Select a status', 'Select a valid status')).toBeUndefined();
  });

  test('validateEditTaskForm allows past due dates', () => {
    const pastYear = String(new Date().getFullYear() - 1);
    const { errors, taskData } = validateEditTaskForm({
      title: '  Review submissions  ',
      description: '  Keep original due date  ',
      status: 'IN_PROGRESS',
      dueDateDay: '14',
      dueDateMonth: '11',
      dueDateYear: pastYear,
      dueTimeHour: '12',
      dueTimeMinute: '05',
    });

    expect(errors).toEqual({});
    expect(taskData).toEqual({
      title: 'Review submissions',
      description: 'Keep original due date',
      status: 'IN_PROGRESS',
      dueDateTime: `${pastYear}-11-14T12:05:00`,
    });
  });

  test('validateEditTaskForm validates other fields identically', () => {
    const { errors, taskData } = validateEditTaskForm({
      title: '',
      description: '',
      status: 'INVALID',
      dueDateDay: '31',
      dueDateMonth: '2',
      dueDateYear: '2027',
      dueTimeHour: '14',
      dueTimeMinute: '30',
    });

    expect(taskData).toBeUndefined();
    expect(errors.title).toBe('Enter a title');
    expect(errors.status).toBe('Select a valid status');
    expect(errors.dueDate).toBe('Enter a real due date');
  });
});
