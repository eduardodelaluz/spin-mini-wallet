import type { WalletAggregateDto } from '../dto/wallet-aggregate.dto';
import type { TransactionRecipient } from '../../application/confirm-transaction/contracts/transaction-recipient.interface';
import type { TransactionAmount } from '../../domain/value-objects/transaction-amount.vo';

/**
 * Agrupa la información necesaria para construir
 * una actualización financiera.
 */
export interface BuildTransferInput {
  /**
   * Agregado financiero actual.
   *
   * @remarks
   * - Tipo: `WalletAggregateDto`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly wallet: WalletAggregateDto;

  /**
   * Destinatario autorizado.
   *
   * @remarks
   * - Tipo: `TransactionRecipient`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly recipient: TransactionRecipient;

  /**
   * Importe validado de la transferencia.
   *
   * @remarks
   * - Tipo: `TransactionAmount`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly amount: TransactionAmount;

  /**
   * Identificador de la nueva transacción.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly transactionId: string;

  /**
   * Clave de idempotencia.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly idempotencyKey: string;

  /**
   * Huella de la solicitud.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly fingerprint: string;

  /**
   * Fecha de confirmación en formato ISO UTC.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly timestamp: string;
}
