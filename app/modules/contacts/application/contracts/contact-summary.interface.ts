/**
 * Representa la información de un contacto
 * disponible para su presentación.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * No contiene información interna de autorización
 * ni datos relacionados con la sesión.
 */
export interface ContactSummary {
  /**
   * Identificador único del contacto.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly id: string;

  /**
   * Nombre visible del destinatario.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly name: string;

  /**
   * Referencia simulada del destinatario.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly reference: string;

  /**
   * Indica si el contacto pertenece a favoritos.
   *
   * @remarks
   * Tipo: `boolean`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly favorite: boolean;
}
