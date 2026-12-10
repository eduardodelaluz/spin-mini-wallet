import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getLoginUseCase } from '@composition/use-cases/get-login-use-case';
import { getSessionService } from '@composition/security/get-session-service';
import { getUserUseCase } from '@composition/use-cases/get-user-use-case';
import { ApplicationError } from '@shared/application/errors/application.error';
import { failure } from '@shared/domain/result/failure';
import { success } from '@shared/domain/result/success';
import { LoginUseCase } from '@modules/authentication/application/login/login.use-case';
import { User } from '@modules/authentication/domain/entities/user.entity';
import { unwrapResult } from '@tests/helpers/unwrap-result';
import { POST as login } from './login/route';
import { POST as logout } from './logout/route';
import { GET as session } from './session/route';

vi.mock('server-only', () => ({}));
vi.mock('@composition/security/get-session-service', () => ({ getSessionService: vi.fn() }));
vi.mock('@composition/use-cases/get-login-use-case', () => ({ getLoginUseCase: vi.fn() }));
vi.mock('@composition/use-cases/get-user-use-case', () => ({ getUserUseCase: vi.fn() }));

const origin = 'http://localhost:3000';
const token = 'synthetic-session';
const expiresAt = 4070952000;
const email = 'prueba@example.test';
const user = unwrapResult(
  User.create({
    id: 'user-001',
    name: 'Usuario de prueba',
  })
);
const executeLogin = vi.fn<ReturnType<typeof getLoginUseCase>['execute']>();
const executeUser = vi.fn<ReturnType<typeof getUserUseCase>['execute']>();
const create = vi.fn<ReturnType<typeof getSessionService>['create']>();
const verify = vi.fn<ReturnType<typeof getSessionService>['verify']>();

describe('Rutas de sesión', () => {
  beforeEach(() => {
    vi.stubEnv('APP_ORIGIN', origin);
    vi.stubEnv('SESSION_SECRET', 'fixture-only-session-secret-value-001-not-real');
    vi.stubEnv('SESSION_COOKIE_SECURE', 'false');
    executeLogin.mockReset().mockResolvedValue(success(user));
    executeUser.mockReset().mockResolvedValue(success(user));
    create.mockReset().mockResolvedValue(token);
    verify
      .mockReset()
      .mockResolvedValue({ id: 'session-001', userId: user.id, issuedAt: 1767268800, expiresAt });
    const loginUseCase = new LoginUseCase({ findById: vi.fn(), findByIdentifier: vi.fn() });
    vi.spyOn(loginUseCase, 'execute').mockImplementation(executeLogin);
    vi.mocked(getLoginUseCase).mockReturnValue(loginUseCase);
    vi.mocked(getUserUseCase).mockReturnValue({ execute: executeUser } as ReturnType<
      typeof getUserUseCase
    >);
    vi.mocked(getSessionService).mockReturnValue({ create, verify } as ReturnType<
      typeof getSessionService
    >);
  });

  it('normaliza la credencial y establece una cookie HttpOnly con el token', async () => {
    const request = new NextRequest(origin + '/api/v1/auth/login', {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify({ identifier: 'PRUEBA@example.test' }),
    });

    const response = await login(request);

    expect(response.status).toBe(200);
    expect(executeLogin).toHaveBeenCalledWith(email);
    expect(create).toHaveBeenCalledWith(user.id);
    expect(response.headers.get('set-cookie')).toEqual(expect.stringContaining('HttpOnly'));
    await expect(response.json()).resolves.toMatchObject({
      data: { user: { id: user.id, name: user.name } },
    });
  });

  it.each([
    ['NOT_FOUND', 401],
    ['SERVICE_UNAVAILABLE', 503],
  ] as const)('traduce %s sin emitir una cookie', async (code, status) => {
    executeLogin.mockResolvedValue(failure(new ApplicationError(code, 'Error sintético.')));
    const request = new NextRequest(origin + '/api/v1/auth/login', {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json' },
      body: JSON.stringify({ identifier: email }),
    });

    const response = await login(request);

    expect(response.status).toBe(status);
    expect(response.headers.has('set-cookie')).toBe(false);
    expect(create).not.toHaveBeenCalled();
  });

  it('expira la cookie al cerrar sesión desde el origen autorizado', async () => {
    const response = await logout(
      new NextRequest(origin + '/api/v1/auth/logout', {
        method: 'POST',
        headers: { origin },
      })
    );

    expect(response.status).toBe(204);
    expect(response.headers.get('set-cookie')).toEqual(expect.stringContaining('Max-Age=0'));
  });

  it.each([
    ['NOT_FOUND', 401],
    ['SERVICE_UNAVAILABLE', 503],
  ] as const)('devuelve el problema de sesión esperado para %s', async (code, status) => {
    executeUser.mockResolvedValue(failure(new ApplicationError(code, 'Error sintético.')));
    const response = await session(
      new NextRequest(origin + '/api/v1/auth/session', {
        headers: { cookie: 'spin_session=' + token },
      })
    );

    expect(executeUser).toHaveBeenCalledWith(user.id);
    expect(response.status).toBe(status);
  });

  it('devuelve solo datos públicos de una sesión vigente', async () => {
    const response = await session(
      new NextRequest(origin + '/api/v1/auth/session', {
        headers: { cookie: 'spin_session=' + token },
      })
    );

    expect(response.status).toBe(200);
    const payload: unknown = await response.json();
    expect(payload).toMatchObject({ data: { user: { id: user.id, name: user.name }, expiresAt } });
    expect(JSON.stringify(payload)).not.toContain(token);
  });
});
