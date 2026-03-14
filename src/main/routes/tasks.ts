import { createTaskRouter } from '../tasks/router';

import { Application } from 'express';

export default function (app: Application): void {
  app.use('/tasks', createTaskRouter());
}
