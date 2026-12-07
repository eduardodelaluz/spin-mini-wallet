import { expect, Locator, test } from '@playwright/test';
import { authenticate } from '../helpers/authenticate';

test.describe('Home y Wallet', (): void => {
  test('debe mostrar el nombre del usuario autenticado', async ({ page }): Promise<void> => {
    await authenticate(page);

    await expect(
      page.getByRole('heading', {
        name: 'Hola, Eduardo de la Luz',
      })
    ).toBeVisible();
  });

  test('debe presentar el saldo disponible', async ({ page }): Promise<void> => {
    await authenticate(page);

    await expect(
      page.getByText('$5,000.00', {
        exact: true,
      })
    ).toBeVisible();
  });

  test('debe mostrar los movimientos recientes', async ({ page }): Promise<void> => {
    await authenticate(page);

    const movements: Locator = page.getByRole('list', {
      name: 'Movimientos recientes',
    });

    await expect(movements.getByRole('listitem')).toHaveCount(2);
  });

  test('debe conservar la información al recargar', async ({ page }): Promise<void> => {
    await authenticate(page);

    await page.reload();

    await expect(
      page.getByText('$5,000.00', {
        exact: true,
      })
    ).toBeVisible();
  });

  test('debe abrir el formulario de nueva transferencia desde Home', async ({
    page,
  }): Promise<void> => {
    await authenticate(page);

    const newTransactionLink = page.getByRole('link', { name: 'Nueva transacción' });
    await expect(newTransactionLink).toHaveAttribute('href', '/transactions/new');
    await newTransactionLink.click();

    await expect(page).toHaveURL(/\/transactions\/new$/);
    await expect(page.getByLabel('Importe en pesos mexicanos')).toBeVisible();
    const favorites = page.getByRole('group', { name: 'Contactos favoritos' });
    await expect(favorites.getByRole('radio', { name: /Ana Martínez/ })).toBeVisible();
    await expect(favorites.getByRole('radio', { name: /María López/ })).toBeVisible();
  });

  test('debe reemplazar el acceso directo a revisión vacía por captura', async ({ page }) => {
    await authenticate(page);
    await page.goto('/transactions/review');

    await expect(page).toHaveURL(/\/transactions\/new$/);
    await expect(page.getByLabel('Importe en pesos mexicanos')).toHaveValue('');
    await page.goBack();
    await expect(page).toHaveURL(/\/home$/);
  });

  test('debe descartar el borrador al recargar la revisión', async ({ page }) => {
    await authenticate(page);
    await page.getByRole('link', { name: 'Nueva transacción' }).click();
    await page.getByLabel('Importe en pesos mexicanos').fill('350');
    await page.getByRole('radio', { name: /Ana Martínez/ }).check();
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page.getByRole('button', { name: 'Confirmar transferencia' })).toBeDisabled();

    await page.reload();

    await expect(page).toHaveURL(/\/transactions\/new$/);
    await expect(page.getByLabel('Importe en pesos mexicanos')).toHaveValue('');
    await expect(page.getByRole('radio', { name: /Ana Martínez/ })).not.toBeChecked();
  });

  test('debe limpiar la captura al cancelar un borrador editado', async ({ page }) => {
    await authenticate(page);
    await page.getByRole('link', { name: 'Nueva transacción' }).click();
    await page.getByLabel('Importe en pesos mexicanos').fill('350.00');
    await page.getByRole('radio', { name: /Ana Martínez/ }).check();
    await page.getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('button', { name: 'Editar transferencia' }).click();
    await expect(page).toHaveURL(/\/transactions\/new$/);
    await expect(page.getByLabel('Importe en pesos mexicanos')).toHaveValue('350.00');

    await page.getByRole('button', { name: 'Cancelar transferencia' }).click();

    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('link', { name: 'Nueva transacción' }).click();
    await expect(page.getByLabel('Importe en pesos mexicanos')).toHaveValue('');
    await expect(page.getByRole('radio', { name: /Ana Martínez/ })).not.toBeChecked();
  });

  test('debe descartar datos privados al cambiar de cuenta desde revisión', async ({ page }) => {
    await authenticate(page);
    await page.getByRole('link', { name: 'Nueva transacción' }).click();
    await page.getByLabel('Importe en pesos mexicanos').fill('350');
    await page.getByRole('radio', { name: /Ana Martínez/ }).check();
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page.getByRole('button', { name: 'Confirmar transferencia' })).toBeDisabled();

    await page.getByRole('button', { name: 'Cerrar sesión' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await authenticate(page, 'araceli@example.com');
    await expect(page.getByText('$2,500.00', { exact: true })).toBeVisible();
    await page.goto('/transactions/review');

    await expect(page).toHaveURL(/\/transactions\/new$/);
    await expect(page.getByLabel('Importe en pesos mexicanos')).toHaveValue('');
    await expect(page.getByRole('radio', { name: /Sandra Chávez/ })).not.toBeChecked();
    await expect(page.getByRole('radio', { name: /Ana Martínez/ })).toHaveCount(0);
  });

  test('debe revisar con el saldo y los contactos de la sesión activa', async ({ page }) => {
    await authenticate(page, 'araceli@example.com');
    await page.getByRole('link', { name: 'Nueva transacción' }).click();
    await page.getByLabel('Importe en pesos mexicanos').fill('350.00');
    await page.getByRole('radio', { name: /Sandra Chávez/ }).check();
    await page.getByRole('button', { name: 'Continuar' }).click();

    const review = page.getByRole('region', { name: 'Revisa tu transferencia' });
    await expect(review.getByText('Sandra Chávez', { exact: true })).toBeVisible();
    await expect(review.getByText('$2,500.00', { exact: true })).toBeVisible();
    await expect(review.getByText('$2,150.00', { exact: true })).toBeVisible();
  });

  test('no debe generar desplazamiento horizontal', async ({ page }): Promise<void> => {
    await authenticate(page);

    const hasOverflow = await page.evaluate(
      (): boolean => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );

    expect(hasOverflow).toBe(false);
  });

  test('debe presentar una Wallet sin movimientos', async ({ page }): Promise<void> => {
    await authenticate(page, 'araceli@example.com');

    await expect(page.getByText('Sin movimientos')).toBeVisible();
    await expect(
      page.getByText('$2,500.00', {
        exact: true,
      })
    ).toBeVisible();
  });
});
