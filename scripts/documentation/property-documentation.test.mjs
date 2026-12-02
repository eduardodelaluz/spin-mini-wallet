import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import { validatePropertyAccess } from './validate-property-access.mjs';
import { validatePropertyType } from './validate-property-type.mjs';
import { validatePropertyMutability } from './validate-property-mutability.mjs';

/**
 * Construye un nodo de propiedad TypeScript
 * a partir de una declaración de prueba.
 *
 * @param {string} declaration Declaración de propiedad.
 *
 * @returns {ts.PropertyDeclaration} Nodo de propiedad.
 *
 * @throws {Error} Cuando no existe una propiedad válida.
 */
function createProperty(declaration) {
  const source = ts.createSourceFile(
    'example.ts',
    `class Example { ${declaration} }`,
    ts.ScriptTarget.Latest,
    true
  );
  const statement = source.statements[0];

  if (!statement || !ts.isClassDeclaration(statement)) {
    throw new Error('No se encontró la clase.');
  }

  const property = statement.members[0];

  if (!property || !ts.isPropertyDeclaration(property)) {
    throw new Error('No se encontró la propiedad.');
  }

  return property;
}

describe('Validación de documentación de propiedades', () => {
  it('debe aceptar un acceso correctamente documentado', () => {
    const node = createProperty('private readonly id: string;');

    expect(validatePropertyAccess(node, 'Acceso: privado (`private`).')).toEqual([]);
  });

  it('debe rechazar un acceso incorrecto', () => {
    const node = createProperty('protected id: string;');

    expect(validatePropertyAccess(node, 'Acceso: público.')).toHaveLength(1);
  });

  it('debe aceptar el tipo correcto', () => {
    const node = createProperty('public id: string;');

    expect(validatePropertyType(node, 'Tipo: `string`.')).toEqual([]);
  });

  it('debe rechazar un tipo incorrecto', () => {
    const node = createProperty('public id: string;');

    expect(validatePropertyType(node, 'Tipo: `number`.')).toHaveLength(1);
  });

  it('debe validar propiedades de solo lectura', () => {
    const node = createProperty('public readonly id: string;');

    expect(validatePropertyMutability(node, 'Mutabilidad: solo lectura.')).toEqual([]);
  });

  it('debe rechazar mutabilidad incorrecta', () => {
    const node = createProperty('public readonly id: string;');

    expect(validatePropertyMutability(node, 'Mutabilidad: modificable.')).toHaveLength(1);
  });
});
