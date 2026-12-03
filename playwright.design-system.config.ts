import { defineConfig, devices } from '@playwright/test';

/**
 * Dirección del catálogo durante las pruebas.
 *
 * @remarks
 * Tipo: `string`.
 * Acceso: privado al módulo, sin exportación.
 * Mutabilidad: constante.
 */
const DESIGN_SYSTEM_BASE_URL: string = 'http://127.0.0.1:3200';

/**
 * Configuración de pruebas visuales y de accesibilidad
 * del catálogo de componentes.
 *
 * @remarks
 * Utiliza un servidor de desarrollo independiente
 * debido a que el catálogo no está disponible
 * en compilaciones productivas.
 */
export default defineConfig({
  testDir: './tests/e2e/design-system',
  testMatch: '**/*.spec.ts',
  workers: 1,
  retries: 0,
  forbidOnly: process.env.CI === 'true',
  reporter: [
    ['list'],
    [
      'html',
      {
        open: 'never',
        outputFolder: 'playwright-report/design-system',
      },
    ],
  ],
  outputDir: 'test-results/design-system',
  use: {
    baseURL: DESIGN_SYSTEM_BASE_URL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      name: 'mobile',
      use: {
        ...devices['Pixel 7'],
      },
    },
  ],
  webServer: {
    command: 'npm run dev:web -- --hostname 127.0.0.1 --port 3200',
    url: `${DESIGN_SYSTEM_BASE_URL}/design-system`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
