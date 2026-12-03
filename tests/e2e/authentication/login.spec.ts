import { expect, Route, test } from '@playwright/test';

test.describe('Autenticación', (): void => {
  test('debe mostrar el formulario de inicio de sesión', async ({ page }): Promise<void> => {
    await page.goto('/login');

    await expect(
      page.getByRole('textbox', {
        name: 'Correo electrónico o teléfono',
      })
    ).toBeVisible();
    await expect(
      page.getByRole('button', {
        name: 'Continuar',
      })
    ).toBeEnabled();
  });

  test('debe validar un identificador obligatorio', async ({ page }): Promise<void> => {
    await page.goto('/login');
    await page
      .getByRole('button', {
        name: 'Continuar',
      })
      .click();

    await expect(
      page.getByText('Ingresa tu correo electrónico o teléfono.', {
        exact: true,
      })
    ).toBeVisible();
  });

  test('debe rechazar un formato inválido', async ({ page }): Promise<void> => {
    await page.goto('/login');
    await page.getByRole('textbox').fill('correo-invalido');
    await page
      .getByRole('button', {
        name: 'Continuar',
      })
      .click();

    await expect(
      page.getByText('Ingresa un correo electrónico válido o un teléfono de 10 dígitos.')
    ).toBeVisible();
  });

  test('debe autenticar mediante correo electrónico', async ({ page }): Promise<void> => {
    await page.goto('/login');
    await page.getByRole('textbox').fill('eduardo@example.com');
    await page
      .getByRole('button', {
        name: 'Continuar',
      })
      .click();

    await expect(page).toHaveURL(/\/home$/);
  });

  test('debe autenticar mediante teléfono', async ({ page }): Promise<void> => {
    await page.goto('/login');
    await page.getByRole('textbox').fill('0000000001');
    await page
      .getByRole('button', {
        name: 'Continuar',
      })
      .click();

    await expect(page).toHaveURL(/\/home$/);
  });

  test('debe presentar un error de comunicación', async ({ page }): Promise<void> => {
    await page.route('**/api/v1/auth/login', async (route: Route): Promise<void> => {
      await route.abort('failed');
    });
    await page.goto('/login');
    await page.getByRole('textbox').fill('eduardo@example.com');
    await page
      .getByRole('button', {
        name: 'Continuar',
      })
      .click();

    await expect(
      page
        .getByRole('alert')
        .filter({ hasText: 'No fue posible iniciar sesión. Intenta nuevamente.' })
    ).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });
});
