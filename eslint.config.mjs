import { defineConfig, globalIgnores } from 'eslint/config';

import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';
import prettierConfig from 'eslint-plugin-prettier/recommended';
import prettier from 'eslint-config-prettier/flat';
import tsdoc from 'eslint-plugin-tsdoc';
import jsdoc from 'eslint-plugin-jsdoc';

/**
 * Configuración del análisis estático del proyecto.
 *
 * @remarks
 * Integra las recomendaciones de Next.js, TypeScript,
 * documentación y formato de código.
 */
export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  {
    files: ['app/**/*.{ts,tsx}'],
    plugins: {
      tsdoc,
      jsdoc,
    },
    rules: {
      'tsdoc/syntax': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
        },
      ],
      '@typescript-eslint/explicit-member-accessibility': [
        'error',
        {
          accessibility: 'explicit',
        },
      ],
      '@typescript-eslint/explicit-module-boundary-types': 'error',
      'jsdoc/require-jsdoc': [
        'error',
        {
          publicOnly: false,
          require: {
            ArrowFunctionExpression: false,
            ClassDeclaration: true,
            ClassExpression: false,
            FunctionDeclaration: true,
            FunctionExpression: false,
            MethodDefinition: true,
          },
          contexts: [
            'TSInterfaceDeclaration',
            'TSTypeAliasDeclaration',
            'TSPropertySignature',
            'PropertyDefinition',
            'TSMethodSignature',
          ],
        },
      ],
      'no-debugger': 'error',
      'no-console': [
        'warn',
        {
          allow: ['warn', 'error'],
        },
      ],
      eqeqeq: ['error', 'always'],
      complexity: ['warn', 10],
      'max-depth': ['warn', 3],
    },
  },
  prettierConfig,
  prettier,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'coverage/**',
    'playwright-report/**',
    'test-results/**',
    'docs/api/**',
    'next-env.d.ts',
    'mocks/runtime/**',
  ]),
]);
