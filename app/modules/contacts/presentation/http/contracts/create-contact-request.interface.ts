/**
 * Representa la solicitud de registro
 * de un destinatario.
 */
export interface CreateContactRequest {
  /**
   * Nombre del destinatario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly name: string;

  /**
   * Referencia simulada del destinatario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly reference: string;

  /**
   * Indica si se guardará como favorito.
   *
   * @remarks
   * - Tipo: `boolean`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly favorite: boolean;
}
