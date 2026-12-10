import type { ConfirmationReservationDto } from './confirmation-reservation.dto';
import type { TransactionDto } from './transaction.dto';
import type { IdempotencyRecordDto } from './idempotency-record.dto';

/**
 * Representa el agregado financiero
 * almacenado en JSON Server.
 */
export interface WalletAggregateDto {
  /**
   * Identificador de la cartera.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly id: string;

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
   * Saldo disponible en centavos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly balanceInCents: number;

  /**
   * Moneda utilizada por la cartera.
   *
   * @remarks
   * - Tipo: `'MXN'`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly currency: 'MXN';

  /**
   * Número de revisión del agregado.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly version: number;

  /**
   * Movimientos financieros registrados.
   *
   * @remarks
   * - Tipo: `ReadonlyArray<TransactionDto>`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly transactions: ReadonlyArray<TransactionDto>;

  /**
   * Operaciones previamente confirmadas.
   *
   * @remarks
   * - Tipo: `ReadonlyArray<IdempotencyRecordDto>`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly idempotencyRecords: ReadonlyArray<IdempotencyRecordDto>;

  /**
   * Reserva de confirmación vigente. Los agregados anteriores pueden omitirla.
   *
   * @remarks
   * Tipo: `ConfirmationReservationDto | null`. Acceso: público por contrato.
   * Mutabilidad: solo lectura.
   */
  readonly confirmationReservation?: ConfirmationReservationDto | null;
}
