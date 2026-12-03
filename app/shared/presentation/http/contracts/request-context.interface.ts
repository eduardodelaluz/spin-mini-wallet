/**
 * Contiene información contextual de una solicitud.
 */
export interface RequestContext {
  /**
   * Identificador de seguimiento.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly requestId: string;

  /**
   * Ruta solicitada, sin parámetros de consulta.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly pathname: string;
}
