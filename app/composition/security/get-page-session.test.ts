import { describe, expect, it, vi } from 'vitest';

import { getPageSession } from './get-page-session';

const { get, verify } = vi.hoisted(() => ({ get: vi.fn(), verify: vi.fn() }));
vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ cookies: async () => ({ get }) }));
vi.mock('./get-session-service', () => ({ getSessionService: () => ({ verify }) }));

describe('getPageSession', () => {
  it.each([
    ['false', 'spin_session'],
    ['true', '__Host-spin_session'],
  ])('selecciona la cookie configurada con Secure=%s y verifica su valor', async (secure, name) => {
    vi.stubEnv('APP_ORIGIN', 'http://localhost:3000');
    vi.stubEnv('SESSION_SECRET', 'fixture-only-session-secret-value-001-not-real');
    vi.stubEnv('SESSION_COOKIE_SECURE', secure);
    const session = { id: 'session-001', userId: 'user-001', issuedAt: 1, expiresAt: 2 };
    get.mockReturnValueOnce({ value: 'synthetic' });
    verify.mockResolvedValueOnce(session);
    await expect(getPageSession()).resolves.toEqual(session);
    expect(get).toHaveBeenCalledExactlyOnceWith(name);
    expect(verify).toHaveBeenCalledExactlyOnceWith('synthetic');
  });

  it('omite la verificación sin cookie y rechaza la cookie inválida', async () => {
    vi.stubEnv('APP_ORIGIN', 'http://localhost:3000');
    vi.stubEnv('SESSION_SECRET', 'fixture-only-session-secret-value-001-not-real');
    vi.stubEnv('SESSION_COOKIE_SECURE', 'false');
    await expect(getPageSession()).resolves.toBeNull();
    expect(verify).not.toHaveBeenCalled();
    get.mockReturnValueOnce({ value: 'synthetic-invalid' });
    verify.mockResolvedValueOnce(null);
    await expect(getPageSession()).resolves.toBeNull();
    expect(verify).toHaveBeenCalledExactlyOnceWith('synthetic-invalid');
  });
});
