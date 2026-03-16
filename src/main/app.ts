import * as fs from 'fs';
import * as path from 'path';

import { HTTPError } from './HttpError';
import { setupDev } from './development';
import { Nunjucks } from './modules/nunjucks';
import { createCsrfMiddleware, csrfErrorCode } from './security/csrf';
import { flashCookieName, parseFlashMessage } from './shared/flash';

import * as bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import express from 'express';
import { glob } from 'glob';
import favicon from 'serve-favicon';

const env = process.env.NODE_ENV || 'development';
const developmentMode = env === 'development';

export const app = express();
app.locals.ENV = env;
app.disable('x-powered-by');

// Nunjucks is configured once here so all route files can focus on data, not view setup.
new Nunjucks(developmentMode).enableFor(app);

const faviconPath = path.join(__dirname, 'public', 'assets', 'images', 'favicon.ico');
if (fs.existsSync(faviconPath)) {
  app.use(favicon(faviconPath));
}

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache, max-age=0, must-revalidate, no-store');
  next();
});
// Flash messages are stored in a cookie so they survive redirects once.
app.use((req, res, next) => {
  const rawFlash = req.cookies[flashCookieName];
  const flash = parseFlashMessage(rawFlash);
  if (flash) {
    res.locals.flash = flash;
    res.clearCookie(flashCookieName);
  }
  next();
});
app.use(createCsrfMiddleware(env));

// Route modules are loaded automatically from the routes directory.
glob
  .sync(__dirname + '/routes/**/*.+(ts|js)')
  .map(filename => require(filename))
  .forEach(route => route.default(app));

const registerTerminalMiddleware = (): void => {
  app.use((req, res) => {
    res.status(404);
    res.render('not-found');
  });

  app.use(
    (err: HTTPError & { code?: string }, req: express.Request, res: express.Response, next: express.NextFunction) => {
      if (err.code === csrfErrorCode) {
        res.status(403);
        res.render('error');
        return;
      }

      console.log(err);
      res.locals.message = err.message;
      res.locals.error = env === 'development' ? err : {};
      res.status(err.status || 500);
      res.render('error');
      void req;
      void next;
    }
  );
};

let appReady = Promise.resolve();
if (developmentMode) {
  // In development we wait for webpack middleware before accepting requests.
  appReady = setupDev(app, true).then(() => {
    registerTerminalMiddleware();
  });
} else {
  registerTerminalMiddleware();
}

export { appReady };
