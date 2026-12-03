/**
 * Representa los posibles resultados
 * simulados de una transferencia.
 *
 * @remarks
 * No representa el estado persistido de
 * una entidad Transaction.
 */
export type TransactionOutcome =
  'success' | 'network-error' | 'insufficient-funds' | 'timeout' | 'unknown-error';
