import type { Response } from 'express';

export type FlashMessage = {
  type: 'success' | 'error';
  message: string;
};

export const flashCookieName = 'taskFlash';

const isFlashMessage = (value: unknown): value is FlashMessage => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const flash = value as Partial<FlashMessage>;
  return (flash.type === 'success' || flash.type === 'error') && typeof flash.message === 'string';
};

export const parseFlashMessage = (rawFlash: unknown): FlashMessage | undefined => {
  if (typeof rawFlash !== 'string') {
    return undefined;
  }

  try {
    // Guard against malformed cookie values rather than throwing in middleware.
    const flash = JSON.parse(rawFlash) as unknown;
    return isFlashMessage(flash) ? flash : undefined;
  } catch {
    return undefined;
  }
};

export const setFlashMessage = (res: Response, flash: FlashMessage): void => {
  // Flash messages are used with redirect-after-post flows like create, update, and delete.
  res.cookie(flashCookieName, JSON.stringify(flash), {
    httpOnly: true,
    sameSite: 'lax',
  });
};
