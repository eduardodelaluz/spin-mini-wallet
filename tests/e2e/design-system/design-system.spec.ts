import AxeBuilder from '@axe-core/playwright';

import { expect, Locator, test } from '@playwright/test';

test.describe('Design System', (): void => {
  test.beforeEach(async ({ page }): Promise<void> => {
    await page.goto('/design-system');
  });

  test('debe mostrar el catálogo de componentes', async ({ page }): Promise<void> => {
    await expect(
      page.getByRole('heading', {
        name: 'Design System',
        level: 1,
      })
    ).toBeVisible();
  });

  test('debe mantener los botones de carga deshabilitados', async ({ page }): Promise<void> => {
    const button = page.getByRole('button', {
      name: 'Procesando',
    });

    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('aria-busy', 'true');
  });

  test('debe relacionar las etiquetas de los campos', async ({ page }): Promise<void> => {
    await expect(page.getByLabel('Correo electrónico')).toBeVisible();
  });

  test('debe permitir navegación mediante teclado', async ({ page }): Promise<void> => {
    const button: Locator = page.getByRole('button', {
      name: 'Transferir',
      exact: true,
    });

    await button.focus();
    await expect(button).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(
      page.getByRole('button', {
        name: 'Guardar',
        exact: true,
      })
    ).toBeFocused();
  });

  test('no debe presentar desbordamiento horizontal', async ({ page }): Promise<void> => {
    const hasOverflow = await page.evaluate(
      (): boolean => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );

    expect(hasOverflow).toBe(false);
  });

  test('no debe presentar violaciones automatizadas de accesibilidad', async ({
    page,
  }): Promise<void> => {
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('debe respetar la preferencia de movimiento reducido', async ({ page }): Promise<void> => {
    await page.emulateMedia({
      reducedMotion: 'reduce',
    });

    const spinner: Locator = page.locator('svg.animate-spin').first();

    await expect(spinner).toHaveCSS('animation-name', 'none');
  });
});
