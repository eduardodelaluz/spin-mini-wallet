/**
 * Normaliza espacios para comparar declaraciones
 * de tipos TypeScript.
 *
 * @param {string} value Tipo que será normalizado.
 *
 * @returns {string} Tipo normalizado.
 */
function normalizeType(value) {
  return value.replace(/\s+/g, '');
}

/**
 * Comprueba que el tipo documentado coincida
 * con el tipo explícito de una propiedad.
 *
 * @param {import('typescript').Node} node Nodo analizado.
 * @param {string} documentation Documentación del nodo.
 *
 * @returns {string[]} Incumplimientos encontrados.
 */
export function validatePropertyType(node, documentation) {
  if (!('type' in node) || !node.type) {
    return ['La propiedad debe declarar un tipo explícito.'];
  }

  const actualType = normalizeType(node.type.getText());
  const match = documentation.match(/Tipo:\s*(?:literal\s+|genérico\s+)?`([^`]+)`/i);
  const documentedType = normalizeType(match?.[1] ?? '');

  if (actualType !== documentedType) {
    return [`El tipo documentado debe ser "${node.type.getText()}".`];
  }

  return [];
}
