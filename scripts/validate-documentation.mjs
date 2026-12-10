import ts from 'typescript';

import { validatePropertyAccess } from './documentation/validate-property-access.mjs';
import { validatePropertyType } from './documentation/validate-property-type.mjs';
import { validatePropertyMutability } from './documentation/validate-property-mutability.mjs';

/**
 * Directorio raíz del código fuente.
 *
 * @type {string}
 * @constant
 */
const SOURCE_DIRECTORY = 'app';

/**
 * Extensiones de archivo que serán analizadas.
 *
 * @type {ReadonlyArray<string>}
 * @constant
 * @readonly
 */
const SOURCE_EXTENSIONS = ['.ts', '.tsx'];

/**
 * Campos obligatorios de documentación para propiedades.
 *
 * @type {ReadonlyArray<string>}
 * @constant
 * @readonly
 */
const REQUIRED_FIELDS = ['Tipo:', 'Acceso:', 'Mutabilidad:'];

/**
 * Determina si un nodo representa una propiedad
 * que debe ser documentada.
 *
 * @param {ts.Node} node Nodo del árbol sintáctico.
 * @returns {boolean} Indica si debe validarse.
 */
function isDocumentableProperty(node) {
  return (
    ts.isPropertyDeclaration(node) ||
    ts.isPropertySignature(node) ||
    (ts.isParameter(node) &&
      ts.isConstructorDeclaration(node.parent) &&
      ts.isParameterPropertyDeclaration(node, node.parent))
  );
}

/**
 * Recupera la documentación asociada a un nodo.
 *
 * @param {ts.Node} node Nodo que será analizado.
 * @param {ts.SourceFile} sourceFile Archivo fuente.
 * @returns {string} Documentación encontrada.
 */
function getDocumentation(node, sourceFile) {
  const documentation = ts.getJSDocCommentsAndTags(node);

  return documentation.map((comment) => comment.getText(sourceFile)).join('\n');
}

/**
 * Determina la línea en la que se declara un nodo.
 *
 * @param {ts.Node} node Nodo analizado.
 * @param {ts.SourceFile} sourceFile Archivo fuente.
 * @returns {number} Número de línea, comenzando en uno.
 */
function getLineNumber(node, sourceFile) {
  const position = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));

  return position.line + 1;
}

/**
 * Valida la presencia y consistencia de los campos
 * documentales de una propiedad.
 *
 * @param {ts.Node} node Propiedad analizada.
 * @param {ts.SourceFile} sourceFile Archivo fuente.
 *
 * @returns {string[]} Incumplimientos encontrados.
 */
function validateProperty(node, sourceFile) {
  const documentation = getDocumentation(node, sourceFile);
  const lineNumber = getLineNumber(node, sourceFile);
  const missingFields = REQUIRED_FIELDS.filter((field) => !documentation.includes(field)).map(
    (field) => `Falta documentar "${field}".`
  );

  if (missingFields.length > 0) {
    return missingFields.map((error) => `${sourceFile.fileName}:${lineNumber} ${error}`);
  }

  const errors = [
    ...validatePropertyAccess(node, documentation),
    ...validatePropertyType(node, documentation),
    ...validatePropertyMutability(node, documentation),
  ];

  return errors.map((error) => `${sourceFile.fileName}:${lineNumber} ${error}`);
}

/**
 * Recorre recursivamente el árbol de un archivo.
 *
 * @param {ts.Node} node Nodo actual.
 * @param {ts.SourceFile} sourceFile Archivo fuente.
 * @param {string[]} errors Colección de errores.
 * @returns {void}
 */
function visitNode(node, sourceFile, errors) {
  if (isDocumentableProperty(node)) {
    errors.push(...validateProperty(node, sourceFile));
  }

  ts.forEachChild(node, (child) => {
    visitNode(child, sourceFile, errors);
  });
}

/**
 * Analiza la documentación de un archivo TypeScript.
 *
 * @param {string} filePath Ruta del archivo.
 * @returns {string[]} Incumplimientos detectados.
 */
function validateFile(filePath) {
  const content = ts.sys.readFile(filePath);

  if (content === undefined) {
    return [`No fue posible leer ${filePath}.`];
  }

  const sourceFile = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true);

  /** @type {string[]} */
  const errors = [];

  visitNode(sourceFile, sourceFile, errors);

  return errors;
}

/**
 * Ejecuta la validación de documentación.
 *
 * @returns {void}
 */
function main() {
  const files = ts.sys.readDirectory(SOURCE_DIRECTORY, SOURCE_EXTENSIONS, [
    '**/*.test.ts',
    '**/*.test.tsx',
  ]);

  const errors = files.flatMap(validateFile);

  if (errors.length > 0) {
    console.error('Se encontraron problemas de documentación:');

    errors.forEach((error) => {
      console.error(error);
    });

    process.exitCode = 1;
    return;
  }

  console.log(`Documentación validada: ${files.length} archivos.`);
}

main();
