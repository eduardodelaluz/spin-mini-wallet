import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApplicationError } from '@shared/application/errors/application.error';
import { failure } from '@shared/domain/result/failure';
import { success } from '@shared/domain/result/success';
import { GET as contacts, POST as create } from './contacts/route';
import { GET as wallet } from './wallet/route';

const mocks = vi.hoisted(() => ({
  favorites: vi.fn(),
  create: vi.fn(),
  wallet: vi.fn(),
  verify: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('@composition/security/get-session-service', () => ({
  getSessionService: () => ({ verify: mocks.verify }),
}));
vi.mock('@composition/use-cases/get-favorite-contacts-use-case', () => ({
  getFavoriteContactsUseCase: () => ({ execute: mocks.favorites }),
}));
vi.mock('@composition/use-cases/get-create-contact-use-case', () => ({
  getCreateContactUseCase: () => ({ execute: mocks.create }),
}));
vi.mock('@composition/use-cases/get-wallet-use-case', () => ({
  getWalletUseCase: () => ({ execute: mocks.wallet }),
}));

const origin = 'http://localhost:3000';
const input = { name: 'Contacto sintético', reference: 'demo-001', favorite: true };

describe('API de contactos y cartera', () => {
  beforeEach(() => {
    vi.stubEnv('APP_ORIGIN', origin);
    vi.stubEnv('SESSION_SECRET', 'fixture-only-session-secret-value-001-not-real');
    vi.stubEnv('SESSION_COOKIE_SECURE', 'false');
    mocks.verify.mockResolvedValue({
      id: 'session-001',
      userId: 'user-001',
      issuedAt: 1,
      expiresAt: 4070952000,
    });
  });

  it.each([
    ['/contacts', contacts, mocks.favorites, []],
    ['/wallet', wallet, mocks.wallet, { id: 'wallet-001' }],
  ] as const)(
    'lee %s exclusivamente para el titular de la sesión',
    async (path, handler, execute, data) => {
      execute.mockResolvedValueOnce(success(data));
      const response = await handler(
        new NextRequest(origin + '/api/v1' + path + '?userId=user-other', {
          headers: { cookie: 'spin_session=synthetic' },
        })
      );
      expect(response.status).toBe(200);
      expect(execute).toHaveBeenCalledExactlyOnceWith('user-001');
      await expect(response.json()).resolves.toMatchObject({ data });
    }
  );

  it('rechaza lecturas sin sesión antes de llamar a los casos de uso', async () => {
    expect((await contacts(new NextRequest(origin + '/api/v1/contacts'))).status).toBe(401);
    expect((await wallet(new NextRequest(origin + '/api/v1/wallet'))).status).toBe(401);
    expect(mocks.favorites).not.toHaveBeenCalled();
    expect(mocks.wallet).not.toHaveBeenCalled();
  });

  it('registra un contacto y obtiene el titular desde la sesión', async () => {
    mocks.create.mockResolvedValueOnce(
      success({ ...input, id: 'contact-001', userId: 'user-001' })
    );
    const response = await create(
      new NextRequest(origin + '/api/v1/contacts', {
        method: 'POST',
        headers: { origin, cookie: 'spin_session=synthetic', 'content-type': 'application/json' },
        body: JSON.stringify(input),
      })
    );
    expect(response.status).toBe(201);
    expect(mocks.create).toHaveBeenCalledExactlyOnceWith({ ...input, userId: 'user-001' });
    await expect(response.json()).resolves.toMatchObject({ data: { id: 'contact-001' } });
  });

  it.each([
    [origin, { ...input, userId: 'user-other' }, 422],
    [origin, { ...input, reference: '!' }, 422],
    ['https://external.example.test', input, 403],
  ])(
    'rechaza solicitudes de registro inválidas con código %s',
    async (requestOrigin, body, status) => {
      const response = await create(
        new NextRequest(origin + '/api/v1/contacts', {
          method: 'POST',
          headers: {
            origin: requestOrigin,
            cookie: 'spin_session=synthetic',
            'content-type': 'application/json',
          },
          body: JSON.stringify(body),
        })
      );
      expect(response.status).toBe(status);
      expect(mocks.create).not.toHaveBeenCalled();
    }
  );

  it('traduce el fallo de cartera a un problema público', async () => {
    mocks.wallet.mockResolvedValueOnce(
      failure(new ApplicationError('NOT_FOUND', 'Detalle interno'))
    );
    const response = await wallet(
      new NextRequest(origin + '/api/v1/wallet', {
        headers: { cookie: 'spin_session=synthetic' },
      })
    );
    expect(response.status).toBe(404);
    const body: unknown = await response.json();
    expect(body).toMatchObject({ code: 'NOT_FOUND' });
    expect(JSON.stringify(body)).not.toContain('Detalle interno');
  });
});
