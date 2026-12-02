/**
 * Representa una respuesta HTTP normalizada.
 *
 * @typeParam TData - Tipo esperado del contenido.
 */
export interface HttpResponse<TData> {
  /**
   * Contenido devuelto por el servicio.
   *
   * @remarks
   * - Tipo: `TData`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly data: TData;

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
   * Identificador de correlación.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly correlationId: string;

  /**
   * Número total de intentos realizados.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly attempts: number;

  /**
   * Duración acumulada de la operación.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   *
   * Incluye solicitudes y tiempos de espera.
   * Se expresa en milisegundos.
   */
  readonly durationMs: number;
}
