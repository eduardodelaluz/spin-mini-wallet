import type { ClockPort } from '@shared/application/ports/clock.port';
import type { IdGenerator } from '@shared/application/ports/id-generator.port';
import type { KeyedLockPort } from '@shared/application/ports/keyed-lock.port';
import type { TransactionOutcomeProvider } from '../../application/ports/transaction-outcome-provider.port';
import type { TransactionRecipientPort } from '../../application/ports/transaction-recipient.port';
import type { HttpWalletAggregateRepository } from '../repositories/http-wallet-aggregate.repository';
import type { IdempotencyService } from '../services/idempotency.service';

/**
 * Agrupa las dependencias necesarias
 * para ejecutar una transferencia.
 */
export interface TransferExecutionDependencies {
  /**
   * Repositorio del agregado financiero.
   *
   * @remarks
   * - Tipo: `HttpWalletAggregateRepository`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly repository: HttpWalletAggregateRepository;

  /**
   * Puerto de acceso a destinatarios.
   *
   * @remarks
   * - Tipo: `TransactionRecipientPort`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly recipients: TransactionRecipientPort;

  /**
   * Proveedor de resultados simulados.
   *
   * @remarks
   * - Tipo: `TransactionOutcomeProvider`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly outcomes: TransactionOutcomeProvider;

  /**
   * Servicio de idempotencia.
   *
   * @remarks
   * - Tipo: `IdempotencyService`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly idempotency: IdempotencyService;

  /**
   * Mecanismo de exclusión mutua.
   *
   * @remarks
   * - Tipo: `KeyedLockPort`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly lock: KeyedLockPort;

  /**
   * Generador de identificadores.
   *
   * @remarks
   * - Tipo: `IdGenerator`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly idGenerator: IdGenerator;

  /**
   * Reloj utilizado por las operaciones.
   *
   * @remarks
   * - Tipo: `ClockPort`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly clock: ClockPort;
}
