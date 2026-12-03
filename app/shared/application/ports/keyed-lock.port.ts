/**
 * Define un mecanismo de exclusión mutua
 * asociado con una clave.
 *
 * @remarks
 * Las operaciones que comparten una clave
 * se ejecutan secuencialmente.
 */
export interface KeyedLockPort {
  /**
   * Ejecuta una operación bajo exclusión mutua.
   *
   * @remarks
   * Acceso: público por contrato.
   *
   * @typeParam TResult - Resultado de la operación.
   * @param key - Identificador del recurso protegido.
   * @param operation - Operación que será ejecutada.
   * @returns Resultado de la operación.
   */
  runExclusive<TResult>(key: string, operation: () => Promise<TResult>): Promise<TResult>;
}
