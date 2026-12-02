/**
 * Define una transformación entre dos modelos.
 *
 * @remarks
 * Permite separar modelos de dominio, persistencia
 * y contratos de transporte.
 *
 * @typeParam TSource - Tipo del modelo de origen.
 * @typeParam TTarget - Tipo del modelo de destino.
 */
export interface Mapper<TSource, TTarget> {
  /**
   * Transforma el modelo de origen.
   *
   * @remarks
   * - Acceso: público por contrato.
   * - Tipo de retorno: `TTarget`.
   *
   * @param source - Modelo de tipo `TSource`.
   *
   * @returns Modelo transformado de tipo `TTarget`.
   */
  map(source: TSource): TTarget;
}
