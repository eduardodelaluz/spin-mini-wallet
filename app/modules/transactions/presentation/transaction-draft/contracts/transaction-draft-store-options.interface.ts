import type { IdempotencyKeyGenerator } from '../types/idempotency-key-generator.type';

/**
 * Define las dependencias configurables
 * para construir el store.
 */
export interface TransactionDraftStoreOptions {
  /**
   * Generador de claves de idempotencia.
   *
   * @remarks
   * Tipo: `IdempotencyKeyGenerator`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly generateIdempotencyKey: IdempotencyKeyGenerator;
}
