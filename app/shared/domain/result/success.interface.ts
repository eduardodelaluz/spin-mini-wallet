/**
 * Representa el resultado exitoso de una operación.
 *
 * @remarks
 * La propiedad `ok` permite distinguir este resultado
 * de una operación fallida.
 *
 * @typeParam T - Tipo del valor obtenido.
 */
export interface Success<T> {
  /**
   * Indicador de ejecución exitosa.
   *
   * @remarks
   * - Tipo: literal `true`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura (`readonly`).
   */
  readonly ok: true;

  /**
   * Valor generado por la operación.
   *
   * @remarks
   * - Tipo: genérico `T`.
   * - Acceso: público por contrato.
   * - Mutabilidad: propiedad de solo lectura.
   *
   * La inmutabilidad interna depende del tipo T.
   */
  readonly value: T;
}
