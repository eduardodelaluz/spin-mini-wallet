/**
 * Define la información necesaria
 * para registrar un destinatario.
 */
export interface CreateContactInput {
  /**
   * Identificador del propietario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   *
   * Debe obtenerse de la sesión del servidor.
   */
  readonly userId: string;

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
   * Indica si debe guardarse como favorito.
   *
   * @remarks
   * - Tipo: `boolean`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly favorite: boolean;
}
