import { expect, test } from '@playwright/test';
import { getSessionCookieName } from '@shared/presentation/http/security/get-session-cookie-name';

test.describe('Gestión de sesión', (): void => {
  const cookieName = getSessionCookieName(false);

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

  test('debe conservar la sesión cuando el BFF rechaza el cierre', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('textbox').fill('eduardo@example.com');
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.route('**/api/v1/auth/logout', (route) =>
      route.fulfill({ status: 503, contentType: 'application/problem+json', body: '{}' })
    );

    await page.getByRole('button', { name: 'Cerrar sesión' }).click();

    await expect(page.getByRole('alert')).toContainText('No fue posible cerrar la sesión');
    await expect(page).toHaveURL(/\/home$/);
    await page.reload();
    await expect(page.getByText('$5,000.00', { exact: true })).toBeVisible();
  });

  test('debe ocultar el contenido restaurado y revalidar la sesión', async ({ page, context }) => {
    await page.goto('/login');
    await page.getByRole('textbox').fill('eduardo@example.com');
    await page.getByRole('button', { name: 'Continuar' }).click();
    const privateHeading = page.getByRole('heading', { name: 'Hola, Eduardo de la Luz' });
    await expect(privateHeading).toBeVisible();

    await page.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false }));
    });
    await expect(privateHeading).toBeVisible();
    await page.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    });
    await expect(privateHeading).toBeHidden();

    await context.clearCookies();
    const redirect = page.waitForURL(/\/login$/);
    await page.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    await redirect;
    await expect(privateHeading).toHaveCount(0);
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
