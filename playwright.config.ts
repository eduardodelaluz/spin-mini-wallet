import { defineConfig, devices } from '@playwright/test';

/**
 * Dirección base del servidor utilizado por las pruebas.
 *
 * @remarks
 * - Tipo: `string`.
 * - Acceso: privado al módulo, sin exportación.
 * - Mutabilidad: referencia constante.
 *
 * Se utiliza un puerto independiente del servidor
 * de desarrollo y de la suite de API.
 */
const BASE_URL = 'http://127.0.0.1:3101';

/**
 * Indica si las pruebas se ejecutan en integración continua.
 *
 * @remarks
 * - Tipo: `boolean`.
 * - Acceso: privado al módulo, sin exportación.
 * - Mutabilidad: referencia constante.
 */
const IS_CI = Boolean(process.env.CI);

/**
 * Configuración de las pruebas de extremo a extremo.
 *
 * @remarks
 * Ejecuta la aplicación compilada para aproximar
 * el comportamiento de un ambiente productivo.
 */
export default defineConfig({
  testDir: './tests/e2e',
  testIgnore: ['**/api/**', '**/design-system/**'],
  fullyParallel: true,
  forbidOnly: IS_CI,
  retries: 0,
  ...(IS_CI ? { workers: 1 } : {}),
  timeout: 30_000,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report/e2e' }]],
  outputDir: 'test-results/e2e',
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      name: 'mobile-chromium',
      use: {
        ...devices['Pixel 7'],
      },
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
      },
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
      },
    },
  ],
  webServer: {
    command: 'npm run start -- --hostname 127.0.0.1 --port 3101',
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
