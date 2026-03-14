import { createCsrfMiddleware } from '../../main/security/csrf';

describe('csrf middleware', () => {
  test('returns a test middleware that attaches a csrf token', () => {
    const [middleware] = createCsrfMiddleware('test');
    const req: Record<string, unknown> = {};
    const res = { locals: {} as Record<string, string> };
    const next = jest.fn();

    middleware(req as never, res as never, next);

    expect(next).toHaveBeenCalled();
    expect(res.locals.csrfToken).toBe('test-csrf-token');
    expect((req.csrfToken as () => string)()).toBe('test-csrf-token');
  });

  test('creates a csrf session identifier when one is missing', () => {
    const [middleware] = createCsrfMiddleware('production');
    const req = { cookies: {} as Record<string, string> };
    const res = {
      cookie: jest.fn(),
    };
    const next = jest.fn();

    middleware(req as never, res as never, next);

    expect(next).toHaveBeenCalled();
    expect(res.cookie).toHaveBeenCalledWith(
      'taskCsrfSession',
      expect.any(String),
      expect.objectContaining({
        httpOnly: true,
        path: '/',
        sameSite: 'strict',
        secure: false,
      })
    );
    expect(req.cookies.taskCsrfSession).toEqual(expect.any(String));
  });

  test('reuses an existing csrf session identifier', () => {
    const [middleware] = createCsrfMiddleware('production');
    const req = { cookies: { taskCsrfSession: 'existing-session' } };
    const res = {
      cookie: jest.fn(),
    };
    const next = jest.fn();

    middleware(req as never, res as never, next);

    expect(next).toHaveBeenCalled();
    expect(res.cookie).not.toHaveBeenCalled();
  });

  test('attaches the request csrf token to locals in non-test environments', () => {
    const middlewares = createCsrfMiddleware('production');
    const attachToken = middlewares[2];
    const req = {
      csrfToken: () => 'attached-token',
    };
    const res = { locals: {} as Record<string, string> };
    const next = jest.fn();

    attachToken(req as never, res as never, next);

    expect(next).toHaveBeenCalled();
    expect(res.locals.csrfToken).toBe('attached-token');
  });
});
