import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/**
 * Configuración de pruebas unitarias e integración.
 *
 * @remarks
 * Utiliza Node.js como entorno predeterminado.
 * Las pruebas de componentes pueden solicitar
 * explícitamente el entorno jsdom.
 */
export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'node',
    globals: false,
    setupFiles: ['./tests/setup/vitest.setup.ts'],
    include: [
      'app/**/*.test.ts',
      'app/**/*.test.tsx',
      'tests/integration/**/*.test.ts',
      'scripts/**/*.test.mjs',
    ],
    exclude: ['node_modules/**', '.next/**', 'tests/e2e/**', 'tests/design-system'],
    clearMocks: true,
    restoreMocks: true,
    unstubEnvs: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['app/**/*.{ts,tsx}'],
      exclude: [
        '**/*.test.ts',
        '**/*.test.tsx',
        '**/*.interface.ts',
        '**/*.type.ts',
        '**/*.d.ts',
        'app/layout.tsx',
      ],
      thresholds: {
        lines: 85,
        statements: 85,
        functions: 85,
        branches: 80,
        'app/**/domain/**/*.ts': {
          lines: 95,
          statements: 95,
          functions: 95,
          branches: 90,
        },
      },
    },
  },
});
