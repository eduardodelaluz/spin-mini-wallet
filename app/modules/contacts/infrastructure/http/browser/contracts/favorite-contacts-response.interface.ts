import type { ContactResponse } from './contact-response.interface';

/**
 * Representa la respuesta HTTP del BFF
 * para la consulta de contactos favoritos.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Contiene el listado de contactos y los
 * metadatos asociados a la solicitud HTTP.
 */
export interface FavoriteContactsResponse {
  /**
   * Listado de contactos favoritos recuperados
   * desde el BFF.
   *
   * @remarks
   * Tipo: `readonly ContactResponse[]`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly data: readonly ContactResponse[];

  /**
   * Metadatos asociados a la respuesta HTTP.
   *
   * @remarks
   * Tipo: `{ readonly requestId: string; }`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly meta: {
    /**
     * Identificador de seguimiento de la solicitud.
     *
     * @remarks
     * Tipo: `string`.
     *
     * Acceso: público por contrato.
     *
     * Mutabilidad: solo lectura (`readonly`).
     */
    readonly requestId: string;
  };
}
