import type { TransactionStatus } from '../../domain/types/transaction-status.type';

/**
 * Representa un movimiento financiero persistido.
 */
export interface TransactionDto {
  /**
   * Identificador de la transacción.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly id: string;

  /**
   * Identificador de la cartera.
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
   * Nombre histórico del destinatario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly recipientName: string;

  /**
   * Importe de la operación en centavos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly amountInCents: number;

  /**
   * Moneda de la operación.
   *
   * @remarks
   * - Tipo: `'MXN'`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly currency: 'MXN';

  /**
   * Estado persistido.
   *
   * @remarks
   * - Tipo: `TransactionStatus`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly status: TransactionStatus;

  /**
   * Fecha de creación en formato ISO UTC.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly createdAt: string;

  /**
   * Fecha de confirmación, cuando existe.
   *
   * @remarks
   * - Tipo: `string | null`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly confirmedAt: string | null;
}
