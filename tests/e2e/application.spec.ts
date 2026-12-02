import { expect, test } from '@playwright/test';

test.describe('Certificación de Mini Wallet', (): void => {
  test('debe mostrar la pantalla inicial', async ({ page }): Promise<void> => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', {
        name: 'Mini Wallet',
      })
    ).toBeVisible();
  });

  test('debe responder las solicitudes HTTP', async ({ request }): Promise<void> => {
    const response = await request.get('/api/v1/health');

    expect(response.status()).toBe(200);

    await expect(response).toBeOK();

    expect(await response.json()).toEqual({
      status: 'ok',
    });
  });
});
