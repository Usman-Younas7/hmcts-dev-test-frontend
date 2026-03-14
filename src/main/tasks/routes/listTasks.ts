import { taskService } from '../../services/taskService';
import { createStatusFilterOptions, getStatusFilter, getTasksEmptyStateMessage } from '../utils/taskRouteUtils';

import type { Router } from 'express';

export const registerListTaskRoutes = (router: Router): void => {
  router.get('/', async (req, res) => {
    const selectedStatus = getStatusFilter(req.query.status);
    const statusFilterOptions = createStatusFilterOptions(selectedStatus);

    try {
      const tasks = await taskService.getAllTasks(selectedStatus === 'ALL' ? undefined : selectedStatus);
      res.render('tasks/list', {
        tasks,
        error: '',
        selectedStatus,
        statusFilterOptions,
        emptyStateMessage: getTasksEmptyStateMessage(selectedStatus),
      });
    } catch {
      res.render('tasks/list', {
        tasks: [],
        error: 'Unable to retrieve tasks. Please try again later.',
        selectedStatus,
        statusFilterOptions,
        emptyStateMessage: getTasksEmptyStateMessage(selectedStatus),
      });
    }
  });
};
