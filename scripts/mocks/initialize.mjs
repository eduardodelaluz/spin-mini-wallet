import { copyFileSync, mkdirSync, constants } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Ruta del archivo que contiene los datos iniciales.
 *
 * @type {string}
 * @access private
 * @constant
 */
const SEED_PATH = fileURLToPath(new URL('../../mocks/fixtures/db.seed.json', import.meta.url));

/**
 * Ruta del archivo utilizado durante la ejecución.
 *
 * @type {string}
 * @access private
 * @constant
 */
const DATABASE_PATH = fileURLToPath(new URL('../../mocks/runtime/db.json', import.meta.url));

/**
 * Inicializa la base de datos simulada.
 *
 * @description
 * Crea el directorio de ejecución cuando no existe
 * y copia los datos iniciales únicamente cuando
 * todavía no existe la base de datos.
 *
 * No sobrescribe información previamente almacenada.
 *
 * @access private
 * @returns {void}
 * @throws {Error} Cuando no es posible crear
 * el directorio o copiar el archivo.
 */
function initialize() {
  mkdirSync(dirname(DATABASE_PATH), {
    recursive: true,
  });

  try {
    copyFileSync(SEED_PATH, DATABASE_PATH, constants.COPYFILE_EXCL);

    console.info('Base de datos simulada inicializada.');
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'EEXIST') {
      console.info('La base de datos simulada ya existe.');

      return;
    }

    throw error;
  }
}

try {
  initialize();
} catch (error) {
  console.error('No fue posible inicializar los datos simulados.', error);

  process.exitCode = 1;
}
