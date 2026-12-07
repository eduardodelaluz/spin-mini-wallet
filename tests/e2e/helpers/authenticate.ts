import { expect, type Page } from '@playwright/test';

/**
 * Establece una sesión utilizando el usuario
 * principal de los datos demostrativos.
 *
 * @param page - Página administrada por Playwright.
 * @param identifier - Correo del usuario del fixture.
 */
export async function authenticate(page: Page, identifier = 'eduardo@example.com'): Promise<void> {
  await page.goto('/login');
  await page
    .getByRole('textbox', {
      name: 'Correo electrónico o teléfono',
    })
    .fill(identifier);
  await page
    .getByRole('button', {
      name: 'Continuar',
    })
    .click();
  await expect(page).toHaveURL(/\/home$/);
}
