import { describe, expect, it } from 'vitest';

import { validateRequestPath } from './validate-request-path';

describe('Validación de rutas HTTP', (): void => {
  it.each(['/users', '/wallets/wallet-001', '/contacts', '/transactions/transaction-001'])(
    'debe permitir la ruta %s',
    (path: string): void => {
      expect(validateRequestPath(path)).toBe(true);
    }
  );

  it.each([
    '',
    '/',
    'users',
    '//external.example/users',
    'https://external.example/users',
    '/users?name=demo',
    '/../users',
    '/%2e%2e/users',
    '/users#fragment',
    '/users\\external',
    '/users//contacts',
  ])('debe rechazar la ruta %s', (path: string): void => {
    expect(validateRequestPath(path)).toBe(false);
  });
});
