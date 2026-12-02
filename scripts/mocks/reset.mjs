import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Ruta del conjunto inicial de datos simulados.
 *
 * @type {string}
 * @access private
 * @constant
 */
const SEED_PATH = fileURLToPath(new URL('../../mocks/fixtures/db.seed.json', import.meta.url));

/**
 * Ruta de la base de datos de ejecución.
 *
 * @type {string}
 * @access private
 * @constant
 */
const DATABASE_PATH = fileURLToPath(new URL('../../mocks/runtime/db.json', import.meta.url));

/**
 * Restablece los datos de demostración.
 *
 * @description
 * Sobrescribe exclusivamente el archivo local
 * utilizado por JSON Server.
 *
 * Requiere confirmación explícita mediante
 * el argumento --confirm.
 *
 * JSON Server debe estar detenido.
 *
 * @access private
 * @returns {void}
 * @throws {Error} Cuando no se confirma la operación
 * o no es posible restablecer el archivo.
 */
function reset() {
  if (!process.argv.includes('--confirm')) {
    throw new Error('Debes confirmar el restablecimiento con --confirm.');
  }

  mkdirSync(dirname(DATABASE_PATH), {
    recursive: true,
  });

  copyFileSync(SEED_PATH, DATABASE_PATH);

  console.info('Datos simulados restablecidos.');
}

try {
  reset();
} catch (error) {
  console.error('No fue posible restablecer los datos.', error);

  process.exitCode = 1;
}
