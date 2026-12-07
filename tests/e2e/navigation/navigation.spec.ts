import { expect, test } from '@playwright/test';

test.describe('Navegación principal', (): void => {
  test('debe redirigir la ruta raíz hacia Login', async ({ page }): Promise<void> => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/login$/);
  });

  test('debe proteger Home cuando no existe sesión', async ({ page }): Promise<void> => {
    await page.goto('/home');

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: /saldo disponible|nueva transferencia|revisa tu transferencia/i,
      })
    ).toHaveCount(0);
  });

  test('debe proteger Nueva transferencia cuando no existe sesión', async ({
    page,
  }): Promise<void> => {
    await page.goto('/transactions/new');

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: /saldo disponible|nueva transferencia|revisa tu transferencia/i,
      })
    ).toHaveCount(0);
  });

  test('debe proteger la revisión de transferencias cuando no existe sesión', async ({ page }) => {
    await page.goto('/transactions/review');

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: /saldo disponible|nueva transferencia|revisa tu transferencia/i,
      })
    ).toHaveCount(0);
  });

  test('debe permitir acceder directamente a Login', async ({ page }): Promise<void> => {
    await page.goto('/login');

    await expect(
      page.getByRole('heading', {
        name: 'Iniciar sesión',
      })
    ).toBeVisible();
  });

  test('debe permitir acceder a Home después de autenticarse', async ({ page }): Promise<void> => {
    await page.goto('/login');
    await page
      .getByRole('textbox', {
        name: 'Correo electrónico o teléfono',
      })
      .fill('eduardo@example.com');
    await page
      .getByRole('button', {
        name: 'Continuar',
      })
      .click();

    await expect(page).toHaveURL(/\/home$/);
    await expect(
      page.getByRole('heading', {
        name: 'Hola, Eduardo de la Luz',
      })
    ).toBeVisible();
  });

  test('debe conservar la sesión al recargar Home', async ({ page }): Promise<void> => {
    await page.goto('/login');
    await page
      .getByRole('textbox', {
        name: 'Correo electrónico o teléfono',
      })
      .fill('eduardo@example.com');
    await page
      .getByRole('button', {
        name: 'Continuar',
      })
      .click();

    await expect(page).toHaveURL(/\/home$/);

    await page.reload();

    await expect(page).toHaveURL(/\/home$/);
    await expect(
      page.getByRole('heading', {
        name: 'Hola, Eduardo de la Luz',
      })
    ).toBeVisible();
  });
});
