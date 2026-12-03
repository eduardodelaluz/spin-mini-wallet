import { copyFileSync, mkdirSync } from 'node:fs';

import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Archivo que contiene los datos iniciales del proyecto.
 *
 * @type {string}
 * @access private
 * @constant
 */
const SEED_FILE = fileURLToPath(new URL('../../mocks/fixtures/db.seed.json', import.meta.url));

/**
 * Archivo de persistencia exclusivo de la suite seleccionada.
 *
 * @type {string}
 * @access private
 * @constant
 */
const TEST_DATABASE_FILE = fileURLToPath(
  new URL(
    process.argv[2] === 'e2e'
      ? '../../mocks/runtime/e2e/db.json'
      : '../../mocks/runtime/testing/db.json',
    import.meta.url
  )
);

/**
 * Inicializa la persistencia utilizada por las pruebas.
 *
 * @remarks
 * Sobrescribe exclusivamente el archivo de pruebas.
 * Debe ejecutarse antes de iniciar JSON Server.
 *
 * @access private
 * @returns {void}
 */
function initializeTestData() {
  mkdirSync(dirname(TEST_DATABASE_FILE), {
    recursive: true,
  });
  copyFileSync(SEED_FILE, TEST_DATABASE_FILE);

  console.info('Datos de prueba inicializados correctamente.');
}

try {
  initializeTestData();
} catch {
  console.error('No fue posible inicializar los datos de prueba.');

  process.exitCode = 1;
}
