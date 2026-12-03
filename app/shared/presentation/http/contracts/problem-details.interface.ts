/**
 * Representa un error HTTP compatible
 * con el formato Problem Details.
 */
export interface ProblemDetails {
  /**
   * Identificador del tipo de problema.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly type: string;

  /**
   * Título legible del problema.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly title: string;

  /**
   * Código de estado HTTP.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly status: number;

  /**
   * Descripción pública del problema.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly detail: string;

  /**
   * Referencia de la solicitud afectada.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly instance: string;

  /**
   * Código de error de la aplicación.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly code: string;

  /**
   * Indica si puede repetirse la operación.
   *
   * @remarks
   * - Tipo: `boolean`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly retryable: boolean;

  /**
   * Identificador de seguimiento.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly requestId: string;
}
