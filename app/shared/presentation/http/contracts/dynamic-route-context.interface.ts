/**
 * Representa los parámetros de una ruta dinámica.
 *
 * @typeParam TParams - Parámetros de la ruta.
 */
export interface DynamicRouteContext<TParams extends Record<string, string>> {
  /**
   * Parámetros proporcionados por Next.js.
   *
   * @remarks
   * - Tipo: `Promise<TParams>`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly params: Promise<TParams>;
}
