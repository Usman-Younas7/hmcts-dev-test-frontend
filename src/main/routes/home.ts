import { Application } from 'express';

export default function (app: Application): void {
  app.get('/', (req, res) => {
    // The task list is the real landing page for the frontend.
    res.redirect('/tasks');
  });
}
