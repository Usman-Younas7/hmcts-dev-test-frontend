import { createTaskRouter } from '../tasks/router';

import { Application } from 'express';

export default function (app: Application): void {
  // Mount the whole task feature under a single base path.
  app.use('/tasks', createTaskRouter());
}
