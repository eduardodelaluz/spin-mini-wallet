import { APIResponse, expect, test } from '@playwright/test';

test.describe('Disponibilidad del BFF', (): void => {
  test('debe responder correctamente al endpoint de salud', async ({ request }): Promise<void> => {
    const response: APIResponse = await request.get('/api/v1/health');

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({
      status: 'ok',
    });
  });

  test('debe responder con contenido JSON', async ({ request }): Promise<void> => {
    const response: APIResponse = await request.get('/api/v1/health');

    expect(response.headers()['content-type']).toContain('application/json');
  });

  test('no debe almacenar en caché el estado de salud', async ({ request }): Promise<void> => {
    const response: APIResponse = await request.get('/api/v1/health');

    expect(response.headers()['cache-control']).toContain('no-store');
  });
});
