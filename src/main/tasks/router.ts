import { registerCreateTaskRoutes } from './routes/createTask';
import { registerDeleteTaskRoutes } from './routes/deleteTask';
import { registerEditTaskRoutes } from './routes/editTask';
import { registerListTaskRoutes } from './routes/listTasks';
import { registerUpdateTaskStatusRoutes } from './routes/updateTaskStatus';
import { registerViewTaskRoutes } from './routes/viewTask';

import { Router } from 'express';

export const createTaskRouter = (): Router => {
  const router = Router();

  // Register task routes together so the feature can stay modular as it grows.
  registerListTaskRoutes(router);
  registerCreateTaskRoutes(router);
  registerEditTaskRoutes(router);
  registerViewTaskRoutes(router);
  registerUpdateTaskStatusRoutes(router);
  registerDeleteTaskRoutes(router);

  return router;
};
