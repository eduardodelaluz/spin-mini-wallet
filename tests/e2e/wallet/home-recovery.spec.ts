import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

test('C05: presenta la carga, informa el error y recupera la wallet al reintentar', async ({
  page,
}) => {
  test.setTimeout(60_000);
  const baseURL = 'http://127.0.0.1:3102';
  const gate = Promise.withResolvers<void>();
  let returnError = true;
  const proxy = createServer(async (request, response) => {
    const upstream = new URL(request.url ?? '/', 'http://127.0.0.1:4101');
    try {
      if (upstream.pathname === '/wallets') {
        await gate.promise;
        if (returnError) {
          response.writeHead(503).end();
          return;
        }
      }
      const payload = await fetch(upstream);
      response.writeHead(payload.status, { 'Content-Type': 'application/json' });
      response.end(Buffer.from(await payload.arrayBuffer()));
    } catch {
      response.writeHead(502).end();
    }
  }).listen(0, '127.0.0.1');
  const mockAddress = await once(proxy, 'listening').then(() => proxy.address());
  if (mockAddress === null || typeof mockAddress === 'string') {
    proxy.close();
    throw new Error('No se obtuvo el puerto del servidor de pruebas.');
  }

  const child = spawn(
    process.execPath,
    [
      resolve(__dirname, '../../../node_modules/next/dist/bin/next'),
      'start',
      '--hostname',
      '127.0.0.1',
      '--port',
      '3102',
    ],
    {
      env: {
        ...process.env,
        APP_ORIGIN: baseURL,
        SESSION_COOKIE_SECURE: 'false',
        SESSION_SECRET: randomBytes(32).toString('base64url'),
        MOCK_API_BASE_URL: 'http://127.0.0.1:' + mockAddress.port,
        HTTP_MAX_RETRIES: '0',
      },
      stdio: 'ignore',
    }
  );
  let processError: Error | undefined;
  child.on('error', (error) => {
    processError = error;
  });
  try {
    await expect
      .poll(async () => {
        if (child.exitCode !== null || processError)
          throw new Error('El servidor de recuperación no inició.');
        return (await fetch(baseURL + '/api/v1/health').catch(() => undefined))?.status;
      })
      .toBe(200);

    await page.goto(baseURL + '/login');
    await page
      .getByRole('textbox', { name: 'Correo electrónico o teléfono' })
      .fill('eduardo@example.com');
    await page.getByRole('button', { name: 'Continuar' }).click();

    const loading = page
      .getByRole('status')
      .filter({ hasText: 'Cargando información de tu Wallet' });
    await expect(loading).toBeVisible();
    gate.resolve();
    const balanceError = page.getByRole('alert').filter({ hasText: 'Saldo no disponible' });
    await expect(balanceError).toBeVisible();

    returnError = false;
    await balanceError.getByRole('button', { name: 'Reintentar' }).click();
    await expect(page.getByText('$5,000.00', { exact: true })).toBeVisible();
  } finally {
    gate.resolve();
    const stopped =
      child.pid !== undefined && child.exitCode === null ? once(child, 'exit') : undefined;
    child.kill();
    proxy.closeAllConnections();
    proxy.close();
    await stopped;
  }
});
