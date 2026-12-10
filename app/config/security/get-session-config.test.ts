import { describe, expect, it, vi } from 'vitest';

import { getSessionConfig } from './get-session-config';

vi.mock('server-only', () => ({}));

const environment: NodeJS.ProcessEnv = {
  NODE_ENV: 'test',
  APP_ORIGIN: 'https://wallet.example.test',
  SESSION_SECRET: 'fixture-only-session-secret-value-001-not-real',
};

describe('Configuración de sesión', () => {
  it('usa una cookie segura por defecto y congela la configuración validada', () => {
    const config = getSessionConfig(environment);
    expect(config).toMatchObject({
      origin: environment.APP_ORIGIN,
      secureCookie: true,
      ttlSeconds: 3600,
    });
    expect(Object.isFrozen(config)).toBe(true);
  });

  it.each([
    [{ SESSION_SECRET: 'short' }, 'La configuración de sesión no es válida.'],
    [{ SESSION_TTL_SECONDS: '299' }, 'La configuración de sesión no es válida.'],
    [
      { APP_ORIGIN: 'https://wallet.example.test/private' },
      'APP_ORIGIN debe contener únicamente el origen.',
    ],
    [{ SESSION_COOKIE_SECURE: 'false' }, 'HTTPS requiere cookies Secure.'],
  ] as const)('rechaza una configuración inválida antes de iniciar sesión', (override, message) => {
    expect(() => getSessionConfig({ ...environment, ...override })).toThrow(message);
  });
});
