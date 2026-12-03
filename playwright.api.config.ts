import { randomBytes } from 'node:crypto';

import { defineConfig } from '@playwright/test';

/**
 * Dirección base del Backend for Frontend
 * utilizado durante las pruebas de integración HTTP.
 *
 * @remarks
 * Tipo: `string`.
 * Acceso: privado al módulo, sin exportación.
 * Mutabilidad: constante.
 *
 * Utiliza un puerto independiente del entorno
 * de desarrollo para evitar interferencias.
 */
const BFF_BASE_URL: string = 'http://127.0.0.1:3100';

/**
 * Dirección base del proveedor de datos simulados.
 *
 * @remarks
 * Tipo: `string`.
 * Acceso: privado al módulo, sin exportación.
 * Mutabilidad: constante.
 *
 * JSON Server utiliza una persistencia independiente
 * de los datos empleados durante el desarrollo.
 */
const MOCK_BASE_URL: string = 'http://127.0.0.1:4100';

/**
 * Indica si las pruebas se ejecutan dentro de
 * un entorno de integración continua.
 *
 * @remarks
 * Tipo: `boolean`.
 * Acceso: privado al módulo, sin exportación.
 * Mutabilidad: constante.
 */
const IS_CI: boolean = process.env.CI === 'true';

/**
 * Configuración de Playwright para las pruebas
 * de integración HTTP del Backend for Frontend.
 *
 * @remarks
 * Esta configuración es independiente de las pruebas
 * E2E de la interfaz gráfica.
 *
 * Sus responsabilidades son:
 *
 * - Inicializar los datos de prueba.
 * - Administrar el ciclo de vida de JSON Server.
 * - Administrar el ciclo de vida de Next.js.
 * - Ejecutar las pruebas de integración HTTP.
 * - Generar reportes y evidencias de ejecución.
 *
 * Las pruebas se ejecutan secuencialmente debido
 * a que comparten una persistencia simulada.
 */
export default defineConfig({
  testDir: './tests/e2e/api',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: IS_CI,
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  reporter: [
    ['list'],
    [
      'html',
      {
        open: 'never',
        outputFolder: 'playwright-report/api',
      },
    ],
  ],
  outputDir: 'test-results/api',
  use: {
    baseURL: BFF_BASE_URL,
    trace: 'retain-on-failure',
    extraHTTPHeaders: {
      Accept: 'application/json',
      Origin: BFF_BASE_URL,
    },
  },
  webServer: [
    {
      command: 'npm run mock:test:init && npm run mock:test:serve',
      url: `${MOCK_BASE_URL}/users`,
      reuseExistingServer: false,
      timeout: 30_000,
      stdout: 'ignore',
      stderr: 'pipe',
    },
    {
      command: 'npm run start -- --hostname 127.0.0.1 --port 3100',
      url: `${BFF_BASE_URL}/api/v1/health`,
      reuseExistingServer: false,
      timeout: 120_000,
      stdout: 'ignore',
      stderr: 'pipe',
      env: {
        APP_ORIGIN: BFF_BASE_URL,
        SESSION_SECRET: randomBytes(32).toString('base64url'),
        SESSION_COOKIE_SECURE: 'false',
        MOCK_API_BASE_URL: MOCK_BASE_URL,
        HTTP_TIMEOUT_MS: '5000',
        HTTP_MAX_RETRIES: '0',
        HTTP_RETRY_BASE_DELAY_MS: '300',
        HTTP_RETRY_MAX_DELAY_MS: '2000',
        HTTP_REQUEST_BUDGET_MS: '15000',
        HTTP_LOG_ENABLED: 'false',
      },
    },
  ],
});
