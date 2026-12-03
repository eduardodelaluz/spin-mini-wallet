import { expect, test } from '@playwright/test';

test.describe('Certificación de Mini Wallet', (): void => {
  test('debe redirigir al inicio de sesión desde la ruta raíz', async ({ page }): Promise<void> => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByRole('textbox', { name: 'Correo electrónico o teléfono' })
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
