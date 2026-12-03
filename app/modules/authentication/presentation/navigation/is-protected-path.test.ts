import { describe, expect, it } from 'vitest';

import { isProtectedPath } from './is-protected-path';

describe('isProtectedPath', (): void => {
  it.each([
    '/home',
    '/home/profile',
    '/transactions',
    '/transactions/new',
    '/transactions/review',
    '/transactions/transaction-001/receipt',
  ])('debe identificar %s como ruta privada', (pathname: string): void => {
    expect(isProtectedPath(pathname)).toBe(true);
  });

  it.each([
    '/',
    '/login',
    '/design-system',
    '/homepage',
    '/transactions-public',
    '/api/v1/wallet',
    '/favicon.ico',
  ])('no debe identificar %s como ruta privada', (pathname: string): void => {
    expect(isProtectedPath(pathname)).toBe(false);
  });
});
