import * as path from 'path';

import * as express from 'express';
import * as nunjucks from 'nunjucks';

export class Nunjucks {
  constructor(public developmentMode: boolean) {
    this.developmentMode = developmentMode;
  }

  enableFor(app: express.Express): void {
    app.set('view engine', 'njk');
    const env = nunjucks.configure(path.join(__dirname, '..', '..', 'views'), {
      autoescape: true,
      watch: this.developmentMode,
      express: app,
    });
    // Shared filter keeps task dates formatted the same way across all task screens.
    env.addFilter('formatDate', (dateString: string) => {
      if (!dateString) {
        return '';
      }

      const date = new Date(dateString);
      if (Number.isNaN(date.getTime())) {
        return '';
      }

      const formattedDate = date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      const formattedTime = date
        .toLocaleTimeString('en-GB', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })
        .replace(' am', 'am')
        .replace(' pm', 'pm');

      return `${formattedDate} at ${formattedTime}`;
    });

    // Useful for nav state and page-specific tweaks in templates.
    app.use((req, res, next) => {
      res.locals.pagePath = req.path;
      next();
    });
  }
}
