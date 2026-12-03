/**
 * Contiene metadatos de una respuesta HTTP.
 */
export interface ResponseMeta {
  /**
   * Identificador de seguimiento de la solicitud.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly requestId: string;
}
