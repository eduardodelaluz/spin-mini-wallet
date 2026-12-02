import type { TransactionAmount } from '../value-objects/transaction-amount.vo';
import type { TransactionStatus } from '../types/transaction-status.type';

/**
 * Define la información de una operación financiera.
 */
export interface TransactionProps {
  /**
   * Identificador único de la operación.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly id: string;

  /**
   * Identificador de la cartera de origen.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly walletId: string;

  /**
   * Identificador del destinatario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly recipientId: string;

  /**
   * Monto validado de la transferencia.
   *
   * @remarks
   * - Tipo: `TransactionAmount`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly amount: TransactionAmount;

  /**
   * Estado actual de la operación.
   *
   * @remarks
   * - Tipo: `TransactionStatus`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly status: TransactionStatus;

  /**
   * Fecha de creación en formato ISO 8601 UTC.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly createdAt: string;
}
