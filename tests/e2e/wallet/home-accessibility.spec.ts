import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Home debe acreditar las reglas de accesibilidad evaluadas', async ({
  page,
}): Promise<void> => {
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
      name: 'Saldo disponible',
    })
  ).toBeVisible();

  const results = await new AxeBuilder({
    page,
  })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

  expect(results.violations).toEqual([]);
});
