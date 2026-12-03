import { APIResponse, expect, test } from '@playwright/test';

test.describe('Autenticación y sesión', (): void => {
  test('debe establecer una sesión mediante correo electrónico', async ({
    request,
  }): Promise<void> => {
    const response: APIResponse = await request.post('/api/v1/auth/login', {
      data: {
        identifier: 'eduardo@example.com',
      },
    });

    expect(response.ok()).toBe(true);

    const state = await request.storageState();

    expect(state.cookies.length).toBeGreaterThan(0);
    expect(state.cookies.some((cookie): boolean => cookie.httpOnly)).toBe(true);
  });

  test('debe establecer una sesión mediante teléfono', async ({ request }): Promise<void> => {
    const response: APIResponse = await request.post('/api/v1/auth/login', {
      data: {
        identifier: '0000000001',
      },
    });

    expect(response.ok()).toBe(true);
  });

  test('debe rechazar un identificador con formato incorrecto', async ({
    request,
  }): Promise<void> => {
    const response: APIResponse = await request.post('/api/v1/auth/login', {
      data: {
        identifier: 'correo-invalido',
      },
    });

    expect([400, 422]).toContain(response.status());
  });

  test('debe rechazar una solicitud sin identificador', async ({ request }): Promise<void> => {
    const response: APIResponse = await request.post('/api/v1/auth/login', {
      data: {},
    });

    expect([400, 422]).toContain(response.status());
  });

  test('debe conservar la sesión entre peticiones', async ({ request }): Promise<void> => {
    const login: APIResponse = await request.post('/api/v1/auth/login', {
      data: {
        identifier: 'eduardo@example.com',
      },
    });

    expect(login.ok()).toBe(true);

    const session: APIResponse = await request.get('/api/v1/auth/session');

    expect(session.status()).toBe(200);

    const wallet: APIResponse = await request.get('/api/v1/wallet');

    expect(wallet.status()).toBe(200);
  });

  test('debe finalizar la sesión mediante logout', async ({ request }): Promise<void> => {
    const login: APIResponse = await request.post('/api/v1/auth/login', {
      data: {
        identifier: 'eduardo@example.com',
      },
    });

    expect(login.ok()).toBe(true);

    const logout: APIResponse = await request.post('/api/v1/auth/logout');

    expect(logout.ok()).toBe(true);

    const wallet: APIResponse = await request.get('/api/v1/wallet');

    expect(wallet.status()).toBe(401);
  });

  test('no debe almacenar en caché los datos financieros', async ({ request }): Promise<void> => {
    const login: APIResponse = await request.post('/api/v1/auth/login', {
      data: {
        identifier: 'eduardo@example.com',
      },
    });

    expect(login.ok()).toBe(true);

    const response: APIResponse = await request.get('/api/v1/wallet');

    expect(response.status()).toBe(200);
    expect(response.headers()['cache-control']).toContain('no-store');
  });
});
