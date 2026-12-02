import { getPropertyAccess } from './get-property-access.mjs';

/**
 * Relaciona modificadores de acceso con sus
 * representaciones documentales en español.
 *
 * @type {Readonly<Record<string, string>>}
 * @constant
 * @readonly
 */
const ACCESS_LABELS = Object.freeze({
  public: 'público',
  private: 'privado',
  protected: 'protegido',
  contract: 'público por contrato',
});

/**
 * Comprueba que el acceso documentado corresponda
 * con el modificador declarado.
 *
 * @param {import('typescript').Node} node Nodo analizado.
 * @param {string} documentation Documentación del nodo.
 *
 * @returns {string[]} Incumplimientos encontrados.
 */
export function validatePropertyAccess(node, documentation) {
  const access = getPropertyAccess(node);
  const expected = ACCESS_LABELS[access];
  const match = documentation.match(/Acceso:\s*([^\r\n]+)/i);
  const documented = match?.[1]?.trim() ?? '';
  const pattern = new RegExp(`^${expected}(?:\\s|\\.|\\(|$)`, 'i');

  if (!pattern.test(documented)) {
    return [`El acceso documentado debe ser "${expected}".`];
  }

  if (access === 'public' && documented.includes('por contrato')) {
    return ['La propiedad de clase debe documentarse como pública.'];
  }

  return [];
}
