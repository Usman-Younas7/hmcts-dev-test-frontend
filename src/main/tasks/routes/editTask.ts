import { taskService } from '../../services/taskService';
import { setFlashMessage } from '../../shared/flash';
import {
  getTaskFormValues,
  getTaskIdFromRequest,
  isNotFoundError,
  mapApiErrors,
  parseTaskToFormValues,
  renderEditTask,
} from '../utils/taskRouteUtils';
import { validateEditTaskForm } from '../validators/taskFormValidator';

import type { Router } from 'express';

export const registerEditTaskRoutes = (router: Router): void => {
  router.get('/:id/edit', async (req, res, next) => {
    const id = getTaskIdFromRequest(req, res);
    if (!id) {
      return;
    }

    try {
      const task = await taskService.getTaskById(id);
      renderEditTask(res, task, parseTaskToFormValues(task));
    } catch (error) {
      if (isNotFoundError(error)) {
        res.status(404).render('not-found');
        return;
      }
      next(error);
    }
  });

  router.post('/:id/edit', async (req, res, next) => {
    const id = getTaskIdFromRequest(req, res);
    if (!id) {
      return;
    }

    const values = getTaskFormValues(req.body);
    const { errors, taskData } = validateEditTaskForm(values);

    if (!taskData) {
      // Keep the invalid submission on screen so the user can correct it in place.
      renderEditTask(res, { id }, values, errors);
      return;
    }

    try {
      await taskService.updateTask(id, taskData);
      setFlashMessage(res, { type: 'success', message: 'Task updated successfully' });
      res.redirect(`/tasks/${id}`);
    } catch (error) {
      if (isNotFoundError(error)) {
        res.status(404).render('not-found');
        return;
      }

      const apiErrors = mapApiErrors(error);
      if (Object.keys(apiErrors).length > 0) {
        renderEditTask(res, { id }, values, apiErrors);
        return;
      }

      next(error);
    }
  });
};
