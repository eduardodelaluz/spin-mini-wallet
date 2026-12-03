import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Ubicación de los datos originales del proyecto.
 *
 * @type {string}
 *
 * Acceso: privado al módulo, sin exportación.
 *
 * Mutabilidad: solo lectura.
 */
const SEED_FILE = fileURLToPath(new URL('../../mocks/fixtures/db.seed.json', import.meta.url));

/**
 * Ubicación de los datos exclusivos de pruebas E2E.
 *
 * @type {string}
 *
 * Acceso: privado al módulo, sin exportación.
 *
 * Mutabilidad: solo lectura.
 */
const E2E_DATABASE_FILE = fileURLToPath(
  new URL('../../mocks/runtime/e2e/db.json', import.meta.url)
);

/**
 * Inicializa los datos utilizados por las pruebas E2E.
 *
 * @remarks
 * Acceso: privado al módulo, sin exportación.
 *
 * Restablece los datos demostrativos antes de iniciar
 * una ejecución de pruebas.
 *
 * No modifica los datos de desarrollo ni los datos
 * utilizados por las pruebas de API.
 *
 * Debe ejecutarse antes de iniciar JSON Server.
 *
 * @returns {void}
 */
function initializeE2eData() {
  mkdirSync(dirname(E2E_DATABASE_FILE), {
    recursive: true,
  });

  copyFileSync(SEED_FILE, E2E_DATABASE_FILE);

  console.info('[E2E] Datos inicializados correctamente.');
}

initializeE2eData();
