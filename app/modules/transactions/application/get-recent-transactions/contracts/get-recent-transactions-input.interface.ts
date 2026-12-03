/**
 * Define los parámetros de consulta
 * de movimientos recientes.
 */
export interface GetRecentTransactionsInput {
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
   * Número máximo de movimientos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly limit: number;
}
