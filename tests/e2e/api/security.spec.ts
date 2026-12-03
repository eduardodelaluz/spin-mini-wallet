import { APIResponse, expect, test } from '@playwright/test';

test.describe('Cabeceras de seguridad', (): void => {
  test('debe impedir la interpretación incorrecta del contenido', async ({
    request,
  }): Promise<void> => {
    const response: APIResponse = await request.get('/api/v1/health');

    expect(response.headers()['x-content-type-options']).toBe('nosniff');
  });

  test('debe impedir la inclusión de la aplicación en frames', async ({
    request,
  }): Promise<void> => {
    const response: APIResponse = await request.get('/api/v1/health');

    expect(response.headers()['x-frame-options']).toBe('DENY');
  });

  test('debe establecer una política de referencia', async ({ request }): Promise<void> => {
    const response: APIResponse = await request.get('/api/v1/health');

    expect(response.headers()['referrer-policy']).toBe('strict-origin-when-cross-origin');
  });

  test('debe restringir capacidades innecesarias del navegador', async ({
    request,
  }): Promise<void> => {
    const response: APIResponse = await request.get('/api/v1/health');
    const permissions: string | undefined = response.headers()['permissions-policy'];

    expect(permissions).toContain('camera=()');
    expect(permissions).toContain('microphone=()');
    expect(permissions).toContain('geolocation=()');
  });

  test('debe establecer las restricciones CSP iniciales', async ({ request }): Promise<void> => {
    const response: APIResponse = await request.get('/api/v1/health');
    const policy: string | undefined = response.headers()['content-security-policy'];

    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'self'");
    expect(policy).toContain("form-action 'self'");
  });

  test('no debe exponer la cabecera de identificación del framework', async ({
    request,
  }): Promise<void> => {
    const response: APIResponse = await request.get('/api/v1/health');

    expect(response.headers()['x-powered-by']).toBeUndefined();
  });
});

test.describe('Protección contra solicitudes de origen externo', (): void => {
  test('debe rechazar un login procedente de un origen no autorizado', async ({
    request,
  }): Promise<void> => {
    const response: APIResponse = await request.post('/api/v1/auth/login', {
      headers: {
        Origin: 'https://untrusted.example',
      },
      data: {
        identifier: 'demo@example.com',
      },
    });

    expect(response.status()).toBe(403);
    expect(response.headers()['set-cookie']).toBeUndefined();
  });
});

test.describe('Contratos de error HTTP', (): void => {
  test('debe representar errores mediante Problem Details', async ({ request }): Promise<void> => {
    const response: APIResponse = await request.get('/api/v1/wallet');

    expect(response.status()).toBe(401);
    expect(response.headers()['content-type']).toContain('application/problem+json');

    const problem: unknown = await response.json();

    expect(problem).toMatchObject({
      status: 401,
      title: expect.any(String),
      type: expect.any(String),
    });
  });

  test('no debe exponer información interna en las respuestas de error', async ({
    request,
  }): Promise<void> => {
    const response: APIResponse = await request.get('/api/v1/wallet');

    const body = await response.text();

    expect(body).not.toContain('node_modules');
    expect(body).not.toContain('AxiosError');
    expect(body).not.toContain('MOCK_API_BASE_URL');
    expect(body).not.toContain('127.0.0.1:4100');
    expect(body).not.toContain('"stack"');
  });
});
