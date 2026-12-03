/**
 * Claves utilizadas para identificar las consultas
 * relacionadas con contactos.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura.
 *
 * Las consultas deben invalidarse o eliminarse
 * cuando cambia la sesión autenticada.
 */
export const CONTACTS_QUERY_KEYS = {
  all: ['contacts'] as const,

  favorites: ['contacts', 'favorites'] as const,
} as const;
