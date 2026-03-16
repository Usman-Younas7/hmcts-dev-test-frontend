import { taskService } from '../../services/taskService';
import { setFlashMessage } from '../../shared/flash';
import { getTaskIdFromRequest, isNotFoundError } from '../utils/taskRouteUtils';

import type { Router } from 'express';

const getDeleteBackLink = (id: number, source: unknown): { text: string; href: string } => {
  // Delete can be reached from the list or the detail page, so the back link is contextual.
  if (source === 'detail') {
    return {
      text: 'Back',
      href: `/tasks/${id}`,
    };
  }

  return {
    text: 'Back to tasks',
    href: '/tasks',
  };
};

export const registerDeleteTaskRoutes = (router: Router): void => {
  router.get('/:id/delete', async (req, res, next) => {
    const id = getTaskIdFromRequest(req, res);
    if (!id) {
      return;
    }

    try {
      const task = await taskService.getTaskById(id);
      res.render('tasks/delete', {
        task,
        backLink: getDeleteBackLink(id, req.query.source),
      });
    } catch (error) {
      if (isNotFoundError(error)) {
        res.status(404).render('not-found');
        return;
      }
      next(error);
    }
  });

  router.post('/:id/delete', async (req, res, next) => {
    const id = getTaskIdFromRequest(req, res);
    if (!id) {
      return;
    }

    try {
      await taskService.deleteTask(id);
      setFlashMessage(res, { type: 'success', message: 'Task deleted successfully' });
      res.redirect('/tasks');
    } catch (error) {
      if (isNotFoundError(error)) {
        res.status(404).render('not-found');
        return;
      }
      next(error);
    }
  });
};
