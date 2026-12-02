import type { Currency } from '@shared/domain/types/currency.type';

/**
 * Define la información pública de un comprobante
 * de transferencia confirmada.
 */
export interface TransactionReceipt {
  /**
   * Identificador de la operación confirmada.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly transactionId: string;

  /**
   * Nombre del destinatario al confirmar.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly recipientName: string;

  /**
   * Monto enviado en centavos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly amountInCents: number;

  /**
   * Moneda de la transferencia.
   *
   * @remarks
   * - Tipo: `Currency`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly currency: Currency;

  /**
   * Fecha efectiva de confirmación en formato ISO.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly confirmedAt: string;

  /**
   * Estado definitivo del comprobante.
   *
   * @remarks
   * - Tipo: literal `'confirmed'`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly status: 'confirmed';
}
