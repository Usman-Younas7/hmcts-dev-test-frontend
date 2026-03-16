import { taskService } from '../../services/taskService';
import { getTaskIdFromRequest, isNotFoundError } from '../utils/taskRouteUtils';

import type { Router } from 'express';

export const registerViewTaskRoutes = (router: Router): void => {
  // Task detail stays thin: fetch once and let the template handle presentation.
  router.get('/:id', async (req, res, next) => {
    const id = getTaskIdFromRequest(req, res);
    if (!id) {
      return;
    }

    try {
      const task = await taskService.getTaskById(id);
      res.render('tasks/view', { task });
    } catch (error) {
      if (isNotFoundError(error)) {
        res.status(404).render('not-found');
        return;
      }
      next(error);
    }
  });
};
