import ts from 'typescript';

/**
 * Obtiene el modificador de acceso real de una
 * propiedad TypeScript.
 *
 * @param {ts.Node} node Nodo que representa la propiedad.
 *
 * @returns {'public' | 'private' | 'protected' | 'contract'}
 * Identificador del acceso encontrado.
 */
export function getPropertyAccess(node) {
  if (ts.isPropertySignature(node)) {
    return 'contract';
  }

  if ('name' in node && node.name && ts.isPrivateIdentifier(node.name)) {
    return 'private';
  }

  const modifiers = ts.canHaveModifiers(node) ? (ts.getModifiers(node) ?? []) : [];

  if (modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.PrivateKeyword)) {
    return 'private';
  }

  if (modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.ProtectedKeyword)) {
    return 'protected';
  }

  return 'public';
}
