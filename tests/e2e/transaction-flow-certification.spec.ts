import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test';

import { authenticate } from './helpers/authenticate';

/**
 * Lee los agregados completos del fixture sintético.
 * @param source - Ruta del archivo de pruebas.
 * @returns Agregados de wallet con saldo, movimientos, versión e idempotencia.
 */
async function readWallets(source: string): Promise<unknown[]> {
  const document: unknown = JSON.parse(await readFile(source, 'utf8'));
  if (
    typeof document !== 'object' ||
    document === null ||
    !('wallets' in document) ||
    !Array.isArray(document.wallets) ||
    document.wallets.length === 0
  ) {
    throw new Error('El archivo sintético debe contener agregados de wallet.');
  }
  return document.wallets;
}

/**
 * Comprueba el ancho visible y ejecuta las reglas de accesibilidad.
 * @param page - Página bajo prueba.
 * @param info - Destino de la evidencia.
 * @param name - Identificador de la pantalla.
 * @returns Promesa de la verificación.
 */
async function checkAccessibility(page: Page, info: TestInfo, name: string): Promise<void> {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  );
  const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
  const results = await new AxeBuilder({ page }).withTags(tags).analyze();
  await info.attach('axe-' + name, {
    contentType: 'application/json',
    body: JSON.stringify({
      tags,
      passed: results.passes.map((rule) => rule.id),
      incomplete: results.incomplete.map((rule) => rule.id),
      violations: results.violations.map((rule) => rule.id),
    }),
  });
  expect(results.violations).toEqual([]);
}

/**
 * Alcanza un control por el orden real de tabulación.
 * @param page - Página que recibe las pulsaciones.
 * @param target - Control al que debe llegar el foco.
 * @returns Promesa que verifica el foco visible en el destino.
 */
async function tabTo(page: Page, target: Locator): Promise<void> {
  await expect(target).toBeVisible();
  for (let remaining = 12; remaining > 0; remaining -= 1) {
    if (await target.evaluate((element) => element === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  await expect(target).toBeFocused();
  expect(await target.evaluate((element) => element.matches(':focus-visible'))).toBe(true);
}

/**
 * Abre la captura desde Home.
 * @param page - Página controlada por Playwright.
 * @returns Promesa que espera la ruta de captura.
 */
async function openCapture(page: Page): Promise<void> {
  await authenticate(page);
  await page.getByRole('link', { name: 'Nueva transacción' }).click();
  await expect(page).toHaveURL(/\/transactions\/new$/);
}

test('C12, C16, C22–C25: revisión por teclado sin mutaciones financieras', async ({
  page,
}, info) => {
  test.setTimeout(60_000);
  if (info.project.name === 'mobile-chromium')
    await page.setViewportSize({ width: 390, height: 844 });

  const runtime = resolve(__dirname, '../../mocks/runtime/e2e/db.json');
  const seed = resolve(__dirname, '../../mocks/fixtures/db.seed.json');
  const transferRequests: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (
      request.method() === 'POST' &&
      (path === '/api/v1/transactions' || path === '/api/v1/transactions/')
    ) {
      transferRequests.push(path);
    }
  });
  const before = await readWallets(runtime);
  expect(before).toEqual(await readWallets(seed));

  await openCapture(page);
  const amount = page.getByRole('textbox', { name: 'Importe en pesos mexicanos' });
  const ana = page.getByRole('radio', { name: /Ana Martínez/ });
  const maria = page.getByRole('radio', { name: /María López/ });
  const next = page.getByRole('button', { name: 'Continuar' });
  await expect(ana).toBeVisible();
  await expect(next).toBeVisible();
  await checkAccessibility(page, info, 'captura');

  await tabTo(page, amount);
  await page.keyboard.type('350.00');
  await page.keyboard.press('Tab');
  await expect(ana).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(maria).toBeChecked();
  await page.keyboard.press('ArrowLeft');
  await expect(ana).toBeChecked();
  await tabTo(page, next);
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/transactions\/review$/);
  const review = page.getByRole('region', { name: 'Revisa tu transferencia' });
  for (const text of ['Ana Martínez', 'mock-001', '$350.00', '$5,000.00', '$4,650.00']) {
    await expect(review.getByText(text, { exact: true })).toBeVisible();
  }
  await expect(review.getByRole('button', { name: 'Confirmar transferencia' })).toBeEnabled();
  await checkAccessibility(page, info, 'revision');

  await tabTo(page, review.getByRole('button', { name: 'Editar transferencia' }));
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/transactions\/new$/);
  await expect(amount).toHaveValue('350.00');
  await expect(ana).toBeChecked();
  await next.click();
  await tabTo(page, review.getByRole('button', { name: 'Cancelar transferencia' }));
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByText('$5,000.00', { exact: true })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/transactions\/new$/);
  await expect(amount).toHaveValue('');
  await expect(ana).not.toBeChecked();
  await page.goForward();
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByText('$5,000.00', { exact: true })).toBeVisible();
  expect(transferRequests).toEqual([]);
  expect(await readWallets(runtime)).toEqual(before);
  await info.attach('invariantes-wallet', {
    contentType: 'application/json',
    body: JSON.stringify({
      postTransactions: transferRequests.length,
      walletsCompared: before.length,
      aggregateUnchanged: true,
    }),
  });
});

test('C07 y C21: rechaza una respuesta malformada y recupera la lista vacía', async ({ page }) => {
  let calls = 0;
  await page.route('**/api/v1/contacts', async (route) => {
    calls += 1;
    await route.fulfill({
      json: { data: calls === 1 ? [{ id: 'inválido' }] : [], meta: { requestId: 'cert-contacts' } },
    });
  });
  await openCapture(page);
  await expect(page.getByText('No fue posible consultar los contactos')).toBeVisible();
  await expect(page.getByRole('radio')).toHaveCount(0);
  await page.getByRole('button', { name: 'Reintentar' }).click();
  await expect(page.getByText('Sin contactos favoritos')).toBeVisible();
  expect(calls).toBe(2);
});

test('C08 y C09: registra un favorito una vez y conserva la selección ante errores', async ({
  page,
}) => {
  await openCapture(page);
  const ana = page.getByRole('radio', { name: /Ana Martínez/ });
  await ana.check();
  const add = page.getByRole('button', { name: 'Nuevo contacto' });
  const name = page.getByRole('textbox', { name: 'Nombre del destinatario' });
  const reference = page.getByRole('textbox', { name: 'Referencia de cuenta simulada' });
  const save = page.getByRole('button', { name: 'Guardar contacto' });
  const cancel = page.getByRole('button', { name: 'Cancelar', exact: true });

  await add.click();
  await save.click();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(reference).toHaveAttribute('aria-invalid', 'true');
  await name.fill('Duplicado de prueba');
  await reference.fill('mock-001');
  const duplicate = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/v1/contacts') && response.request().method() === 'POST'
  );
  await save.click();
  expect((await duplicate).status()).toBe(409);
  await expect(page.getByText('No fue posible registrar el contacto')).toBeVisible();
  await cancel.click();
  await expect(ana).toBeChecked();

  await add.click();
  await name.fill('Contacto de certificación');
  await reference.fill('cert-078');
  const created = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/v1/contacts') && response.request().method() === 'POST'
  );
  await save.click();
  expect((await created).status()).toBe(201);
  const selected = page.getByRole('radio', { name: /Contacto de certificación/ });
  await expect(selected).toBeChecked();
  await expect(selected).toHaveCount(1);

  await add.click();
  await name.fill('Contacto interrumpido');
  await reference.fill('cert-error');
  await page.route('**/api/v1/contacts', (route) =>
    route.request().method() === 'POST' ? route.abort('failed') : route.continue()
  );
  await save.click();
  await expect(page.getByText('No fue posible registrar el contacto')).toBeVisible();
  await cancel.click();
  await expect(selected).toBeChecked();
  await expect(page.getByRole('radio', { name: /Contacto interrumpido/ })).toHaveCount(0);
});

test('C11: permite revisar el saldo completo y estima un remanente de cero', async ({ page }) => {
  await openCapture(page);
  await page.getByRole('textbox', { name: 'Importe en pesos mexicanos' }).fill('5000.00');
  await page.getByRole('radio', { name: /Ana Martínez/ }).check();
  await page.getByRole('button', { name: 'Continuar' }).click();
  const review = page.getByRole('region', { name: 'Revisa tu transferencia' });
  await expect(review.getByText('$0.00', { exact: true })).toBeVisible();
  await expect(review.getByRole('button', { name: 'Confirmar transferencia' })).toBeEnabled();
});

test('F01, F02 y F21: una confirmación explícita por teclado abre el comprobante autenticado', async ({
  page,
}, info) => {
  if (info.project.name === 'mobile-chromium') {
    await page.setViewportSize({ width: 390, height: 844 });
  }

  const post = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  const writes: { method: string; key: string | undefined }[] = [];
  await page.route('**/api/v1/transactions', async (route) => {
    const request = route.request();
    writes.push({ method: request.method(), key: request.headers()['idempotency-key'] });
    const body: unknown = request.postDataJSON();
    expect(body).toEqual({ recipientId: 'contact-001', amountInCents: 25000 });
    expect(request.headers()['x-session-context']).toBeTruthy();
    if (request.method() === 'PUT') {
      await route.fulfill({ status: 204 });
      return;
    }
    post.resolve();
    await release.promise;
    await route.fulfill({
      status: 200,
      json: {
        data: {
          transactionId: 'transaction-001',
          recipientName: 'Ana Martínez',
          amountInCents: 25000,
          currency: 'MXN',
          confirmedAt: '2026-01-10T12:00:01.000Z',
          status: 'confirmed',
        },
        meta: { requestId: '550e8400-e29b-41d4-a716-446655440000' },
      },
    });
  });

  await openCapture(page);
  await page.getByRole('textbox', { name: 'Importe en pesos mexicanos' }).fill('250.00');
  await page.getByRole('radio', { name: /Ana Martínez/ }).check();
  await page.getByRole('button', { name: 'Continuar' }).click();
  const control = page.getByRole('button', { name: 'Confirmar transferencia' });
  await expect(control).toBeEnabled();
  expect(writes).toEqual([]);
  await tabTo(page, control);
  await page.keyboard.press('Enter');
  try {
    await post.promise;
    await expect(page.getByText('Transferencia en procesamiento')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Editar transferencia' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Cancelar transferencia' })).toHaveCount(0);
    await page.keyboard.press('Enter');
    expect(writes.map(({ method }) => method)).toEqual(['PUT', 'POST']);
    expect(writes[0]?.key).toBeTruthy();
    expect(writes[1]?.key).toBe(writes[0]?.key);
  } finally {
    release.resolve();
  }

  await expect(page).toHaveURL(/\/transactions\/receipt\/transaction-001$/);
  await expect(page.getByRole('heading', { name: 'Transferencia confirmada' })).toBeVisible();
  expect(writes.filter(({ method }) => method === 'POST')).toHaveLength(1);
});

test('F16: una recarga y una segunda pestaña conservan el bloqueo del BFF', async ({
  page,
  context,
  request,
}) => {
  const endpoint = 'http://127.0.0.1:4101/wallets/wallet-001';
  const before = await request.get(endpoint);
  expect(before.ok()).toBe(true);
  const originalWallet: unknown = await before.json();

  await page.route('**/api/v1/transactions', async (route) => {
    if (route.request().method() === 'POST') {
      await route.abort('timedout');
      return;
    }
    await route.continue();
  });

  try {
    await openCapture(page);
    await page.getByRole('textbox', { name: 'Importe en pesos mexicanos' }).fill('250.00');
    await page.getByRole('radio', { name: /Ana Martínez/ }).check();
    await page.getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('button', { name: 'Confirmar transferencia' }).click();
    await expect(page.getByText('Transferencia en procesamiento')).toBeVisible();
    await expect
      .poll(async () => {
        const current: unknown = await (await request.get(endpoint)).json();
        return current;
      })
      .toMatchObject({ confirmationReservation: { phase: 'prepared' } });

    await page.reload();
    await expect(page).toHaveURL(/\/transactions\/new$/);
    await expect(page.getByText('Transferencia en procesamiento')).toBeVisible();
    const second = await context.newPage();
    await second.goto('/transactions/new');
    await expect(second.getByText('Transferencia en procesamiento')).toBeVisible();
    await expect(second.getByRole('textbox', { name: 'Importe en pesos mexicanos' })).toHaveCount(
      0
    );
    await second.close();
  } finally {
    const reset = await request.put(endpoint, { data: originalWallet as Record<string, unknown> });
    expect(reset.ok()).toBe(true);
    await expect.poll(async () => (await request.get(endpoint)).json()).toEqual(originalWallet);
  }
});
