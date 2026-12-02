import ts from 'typescript';

/**
 * Comprueba la correspondencia entre readonly
 * y la mutabilidad documentada.
 *
 * @param {ts.Node} node Nodo analizado.
 * @param {string} documentation Documentación del nodo.
 *
 * @returns {string[]} Incumplimientos encontrados.
 */
export function validatePropertyMutability(node, documentation) {
  const modifiers = ts.canHaveModifiers(node) ? (ts.getModifiers(node) ?? []) : [];
  const readonly = modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.ReadonlyKeyword);
  const match = documentation.match(/Mutabilidad:\s*([^\r\n]+)/i);
  const documented = match?.[1]?.trim() ?? '';
  const valid = readonly ? /solo lectura/i.test(documented) : /^modificable\b/i.test(documented);

  if (!valid) {
    return [
      readonly
        ? 'La propiedad debe documentarse como solo lectura.'
        : 'La propiedad debe documentarse como modificable.',
    ];
  }

  return [];
}
