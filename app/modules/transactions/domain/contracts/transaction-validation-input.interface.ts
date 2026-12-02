import type { Money } from '@shared/domain/value-objects/money.vo';

/**
 * Define la información necesaria para validar
 * una solicitud de transferencia.
 */
export interface TransactionValidationInput {
  /**
   * Cantidad solicitada en centavos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly amountInCents: number;

  /**
   * Saldo disponible de la cartera.
   *
   * @remarks
   * - Tipo: `Money`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly balance: Money;

  /**
   * Identificador del destinatario seleccionado.
   *
   * @remarks
   * - Tipo: `string | null`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   *
   * Null representa la ausencia de destinatario.
   */
  readonly recipientId: string | null;
}
