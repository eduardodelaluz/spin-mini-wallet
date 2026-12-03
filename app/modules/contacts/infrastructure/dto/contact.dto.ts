/**
 * Representa un contacto almacenado.
 */
export interface ContactDto {
  /**
   * Identificador del contacto.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly id: string;

  /**
   * Identificador del propietario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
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
   * Indica si el contacto es favorito.
   *
   * @remarks
   * - Tipo: `boolean`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly favorite: boolean;
}
