import { randomBytes, randomUUID } from 'crypto';

import { doubleCsrf } from 'csrf-csrf';
import type { Request, RequestHandler } from 'express';

const csrfTokenCookieName = 'taskCsrfToken';
const csrfSessionCookieName = 'taskCsrfSession';
const csrfSecret = process.env.CSRF_SECRET || randomBytes(32).toString('hex');

if (!process.env.CSRF_SECRET) {
  process.stderr.write(
    'WARNING: CSRF_SECRET is not set. Using a random secret - tokens will be invalidated on restart. Set ' +
      'CSRF_SECRET in production.\n'
  );
}

const csrfCookieOptions = {
  httpOnly: true,
  path: '/',
  sameSite: 'strict' as const,
  secure: false,
};

export type CsrfRequest = Request & {
  csrfToken?: () => string;
};

export const csrfErrorCode = 'EBADCSRFTOKEN';

const getCookieValue = (req: Request, cookieName: string): string | undefined =>
  typeof req.cookies?.[cookieName] === 'string' ? req.cookies[cookieName] : undefined;

const ensureCsrfSessionIdentifier: RequestHandler = (req, res, next) => {
  // We use a lightweight per-browser identifier so CSRF tokens can stay stateless.
  const existingIdentifier = getCookieValue(req, csrfSessionCookieName);
  if (existingIdentifier) {
    next();
    return;
  }

  const sessionIdentifier = randomUUID();
  res.cookie(csrfSessionCookieName, sessionIdentifier, csrfCookieOptions);
  req.cookies[csrfSessionCookieName] = sessionIdentifier;
  next();
};

const getSessionIdentifier = (req: Request): string => {
  const sessionIdentifier = getCookieValue(req, csrfSessionCookieName);
  if (!sessionIdentifier) {
    throw new Error('Missing CSRF session identifier');
  }

  return sessionIdentifier;
};

const getCsrfTokenFromRequest = (req: Request): string => (typeof req.body?._csrf === 'string' ? req.body._csrf : '');

const { doubleCsrfProtection } = doubleCsrf({
  cookieName: csrfTokenCookieName,
  cookieOptions: csrfCookieOptions,
  getCsrfTokenFromRequest,
  getSecret: () => csrfSecret,
  getSessionIdentifier,
});

const attachCsrfToken: RequestHandler = (req, res, next) => {
  const csrfRequest = req as CsrfRequest;
  res.locals.csrfToken = typeof csrfRequest.csrfToken === 'function' ? csrfRequest.csrfToken() : '';
  next();
};

const testCsrfProtection: RequestHandler = (req, res, next) => {
  // Tests do not need full CSRF generation, just a stable token in the templates.
  const csrfRequest = req as CsrfRequest;
  csrfRequest.csrfToken = () => 'test-csrf-token';
  res.locals.csrfToken = csrfRequest.csrfToken();
  next();
};

export const createCsrfMiddleware = (env: string): RequestHandler[] =>
  env === 'test' ? [testCsrfProtection] : [ensureCsrfSessionIdentifier, doubleCsrfProtection, attachCsrfToken];
