import { taskService } from '../../services/taskService';
import { setFlashMessage } from '../../shared/flash';
import { getTaskFormValues, mapApiErrors, renderCreateTask } from '../utils/taskRouteUtils';
import { validateCreateTaskForm } from '../validators/taskFormValidator';

import type { Router } from 'express';

export const registerCreateTaskRoutes = (router: Router): void => {
  router.get('/create', (req, res) => {
    renderCreateTask(res, getTaskFormValues({}));
  });

  router.post('/create', async (req, res, next) => {
    const values = getTaskFormValues(req.body);
    const { errors, taskData } = validateCreateTaskForm(values);

    if (!taskData) {
      // Re-render with the submitted values so the user does not lose their work.
      renderCreateTask(res, values, errors);
      return;
    }

    try {
      await taskService.createTask(taskData);
      setFlashMessage(res, { type: 'success', message: 'Task created successfully' });
      res.redirect('/tasks');
    } catch (error) {
      const apiErrors = mapApiErrors(error);
      if (Object.keys(apiErrors).length > 0) {
        renderCreateTask(res, values, apiErrors);
        return;
      }
      next(error);
    }
  });
};
