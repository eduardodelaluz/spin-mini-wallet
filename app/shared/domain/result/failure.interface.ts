/**
 * Representa una operación que no pudo completarse.
 *
 * @typeParam E - Tipo del error producido.
 */
export interface Failure<E> {
  /**
   * Indicador de ejecución fallida.
   *
   * @remarks
   * - Tipo: literal `false`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura (`readonly`).
   */
  readonly ok: false;

  /**
   * Información del error producido.
   *
   * @remarks
   * - Tipo: genérico `E`.
   * - Acceso: público por contrato.
   * - Mutabilidad: propiedad de solo lectura.
   */
  readonly error: E;
}
