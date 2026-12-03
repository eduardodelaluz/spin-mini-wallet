import { APIResponse, expect, test } from '@playwright/test';

/**
 * Endpoints privados que requieren una sesión válida.
 *
 * @remarks
 * - Tipo: `ReadonlyArray<string>`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: solo lectura.
 */
const PROTECTED_ENDPOINTS: ReadonlyArray<string> = Object.freeze([
  '/api/v1/auth/session',
  '/api/v1/wallet',
  '/api/v1/wallet/movements',
  '/api/v1/contacts',
  '/api/v1/transactions/transaction-001',
  '/api/v1/transactions/operations/operation-001',
]);

test.describe('Autorización del BFF', (): void => {
  for (const endpoint of PROTECTED_ENDPOINTS) {
    test(`debe impedir el acceso sin sesión a ${endpoint}`, async ({ request }): Promise<void> => {
      const response: APIResponse = await request.get(endpoint);

      expect(response.status()).toBe(401);
    });
  }

  test('debe impedir transferencias sin sesión', async ({ request }): Promise<void> => {
    const response: APIResponse = await request.post('/api/v1/transactions', {
      headers: {
        'Idempotency-Key': 'a810d715-56f0-4c88-879a-2f157bd54c25',
      },
      data: {
        recipientId: 'contact-001',
        amountInCents: 10000,
      },
    });

    expect(response.status()).toBe(401);
  });
});

test.describe('Propiedad de recursos financieros', (): void => {
  test('debe permitir consultar un comprobante propio', async ({ request }): Promise<void> => {
    const login: APIResponse = await request.post('/api/v1/auth/login', {
      data: {
        identifier: 'eduardo@example.com',
      },
    });

    expect(login.ok()).toBe(true);

    const response: APIResponse = await request.get('/api/v1/transactions/transaction-001');

    expect(response.status()).toBe(200);
  });

  test('no debe permitir consultar un comprobante ajeno', async ({ request }): Promise<void> => {
    const login: APIResponse = await request.post('/api/v1/auth/login', {
      data: {
        identifier: 'araceli@example.com',
      },
    });

    expect(login.ok()).toBe(true);

    const response: APIResponse = await request.get('/api/v1/transactions/transaction-001');

    expect(response.status()).toBe(404);
  });

  test('debe responder de la misma forma para recursos ajenos e inexistentes', async ({
    request,
  }): Promise<void> => {
    const login: APIResponse = await request.post('/api/v1/auth/login', {
      data: {
        identifier: 'araceli@example.com',
      },
    });

    expect(login.ok()).toBe(true);

    const foreign: APIResponse = await request.get('/api/v1/transactions/transaction-001');
    const missing: APIResponse = await request.get('/api/v1/transactions/transaction-unknown');

    expect(foreign.status()).toBe(404);
    expect(missing.status()).toBe(404);
  });
});
