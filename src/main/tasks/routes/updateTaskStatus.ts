import { taskService } from '../../services/taskService';
import { setFlashMessage } from '../../shared/flash';
import { getTaskIdFromRequest, isNotFoundError, renderUpdateStatus, toText } from '../utils/taskRouteUtils';
import { validateTaskStatusSelection } from '../validators/taskFormValidator';

import type { NextFunction, Response, Router } from 'express';

const renderTaskStatusError = async (
  taskId: number,
  res: Response,
  next: NextFunction,
  selectedStatus: string,
  statusError: string
): Promise<void> => {
  try {
    // Re-fetch the task so the page still has the latest task details around the error.
    const task = await taskService.getTaskById(taskId);
    renderUpdateStatus(res, task, selectedStatus, statusError);
  } catch (fetchError) {
    if (isNotFoundError(fetchError)) {
      res.status(404).render('not-found');
      return;
    }
    next(fetchError);
  }
};

export const registerUpdateTaskStatusRoutes = (router: Router): void => {
  router.get('/:id/update-status', async (req, res, next) => {
    const id = getTaskIdFromRequest(req, res);
    if (!id) {
      return;
    }

    try {
      const task = await taskService.getTaskById(id);
      renderUpdateStatus(res, task, task.status);
    } catch (error) {
      if (isNotFoundError(error)) {
        res.status(404).render('not-found');
        return;
      }
      next(error);
    }
  });

  router.post('/:id/update-status', async (req, res, next) => {
    const id = getTaskIdFromRequest(req, res);
    if (!id) {
      return;
    }

    const selectedStatus = toText(req.body.status);
    const statusError = validateTaskStatusSelection(selectedStatus, 'Select a status', 'Select a valid status');
    if (statusError) {
      await renderTaskStatusError(id, res, next, selectedStatus, statusError);
      return;
    }

    try {
      await taskService.updateTaskStatus(id, { status: selectedStatus });
      setFlashMessage(res, { type: 'success', message: 'Task status updated successfully' });
      res.redirect(`/tasks/${id}`);
    } catch (error) {
      if (isNotFoundError(error)) {
        res.status(404).render('not-found');
        return;
      }

      const apiStatusError =
        (error as { response?: { data?: { error?: string } } }).response?.data?.error || 'Unable to update status';
      await renderTaskStatusError(id, res, next, selectedStatus, apiStatusError);
    }
  });
};
