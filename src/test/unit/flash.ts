import { flashCookieName, parseFlashMessage, setFlashMessage } from '../../main/shared/flash';

describe('flash helpers', () => {
  test('parses a valid flash message', () => {
    expect(parseFlashMessage('{"type":"success","message":"Saved"}')).toEqual({
      type: 'success',
      message: 'Saved',
    });
  });

  test('returns undefined for invalid flash payloads', () => {
    expect(parseFlashMessage(42)).toBeUndefined();
    expect(parseFlashMessage('{"type":"warning","message":"Saved"}')).toBeUndefined();
    expect(parseFlashMessage('not json')).toBeUndefined();
  });

  test('stores the flash message in a cookie', () => {
    const res = {
      cookie: jest.fn(),
    };

    setFlashMessage(res as never, { type: 'error', message: 'Something went wrong' });

    expect(res.cookie).toHaveBeenCalledWith(
      flashCookieName,
      JSON.stringify({ type: 'error', message: 'Something went wrong' }),
      {
        httpOnly: true,
        sameSite: 'lax',
      }
    );
  });
});
