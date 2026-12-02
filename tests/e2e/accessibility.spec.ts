import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Accesibilidad de la aplicación', (): void => {
  test('no debe presentar incumplimientos automatizados de accesibilidad', async ({
    page,
  }): Promise<void> => {
    await page.goto('/');

    const results = await new AxeBuilder({
      page,
    })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
