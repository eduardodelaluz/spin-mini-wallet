import { expect, test } from '@playwright/test';
import { getSessionConfig } from '@config/security/get-session-config';
import { getSessionCookieName } from '@shared/presentation/http/security/get-session-cookie-name';

test.describe('Gestión de sesión', (): void => {
  const { secureCookie } = getSessionConfig();
  const cookieName = getSessionCookieName(secureCookie);

  test('debe impedir el acceso privado sin sesión', async ({ page }): Promise<void> => {
    await page.goto('/home');

    await expect(page).toHaveURL(/\/login$/);
  });

  test('debe conservar la sesión al recargar', async ({ page }): Promise<void> => {
    await page.goto('/login');
    await page.getByRole('textbox').fill('eduardo@example.com');
    await page
      .getByRole('button', {
        name: 'Continuar',
      })
      .click();

    await expect(page).toHaveURL(/\/home$/);

    await page.reload();

    await expect(page).toHaveURL(/\/home$/);
  });

  test('debe redirigir a Home cuando existe una sesión', async ({ page }): Promise<void> => {
    await page.goto('/login');
    await page.getByRole('textbox').fill('eduardo@example.com');
    await page
      .getByRole('button', {
        name: 'Continuar',
      })
      .click();

    await expect(page).toHaveURL(/\/home$/);

    await page.goto('/login');

    await expect(page).toHaveURL(/\/home$/);
  });

  test('debe finalizar la sesión y restringir el acceso privado', async ({
    page,
  }): Promise<void> => {
    await page.goto('/login');
    await page.getByRole('textbox').fill('eduardo@example.com');
    await page
      .getByRole('button', {
        name: 'Continuar',
      })
      .click();

    await expect(page).toHaveURL(/\/home$/);

    await page
      .getByRole('button', {
        name: 'Cerrar sesión',
      })
      .click();

    await expect(page).toHaveURL(/\/login$/);

    await page.goto('/home');

    await expect(page).toHaveURL(/\/login$/);
  });

  test('debe rechazar una cookie con un JWT manipulado', async ({
    page,
    context,
    baseURL,
  }): Promise<void> => {
    if (!baseURL) {
      throw new Error('No se ha configurado la URL base de pruebas.');
    }

    await context.addCookies([
      {
        name: cookieName,
        value: 'invalid.mock.token',
        url: baseURL,
        httpOnly: true,
        sameSite: 'Lax',
      },
    ]);
    await page.goto('/home');

    await expect(page).toHaveURL(/\/login$/);
  });

  test('no debe generar redirecciones infinitas con una sesión inválida', async ({
    page,
    context,
    baseURL,
  }): Promise<void> => {
    if (!baseURL) {
      throw new Error('No se ha configurado la URL base de pruebas.');
    }

    await context.addCookies([
      {
        name: cookieName,
        value: 'invalid.mock.token',
        url: baseURL,
        httpOnly: true,
        sameSite: 'Lax',
      },
    ]);
    await page.goto('/login');

    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByRole('textbox', {
        name: 'Correo electrónico o teléfono',
      })
    ).toBeVisible();
  });
});
