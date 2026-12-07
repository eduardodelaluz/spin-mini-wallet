import { Money } from '@shared/domain/value-objects/money.vo';
import { TransactionPolicy } from '@modules/transactions/domain/policies/transaction.policy';
import type { Result } from '@shared/domain/result/result.type';
import type { DomainError } from '@shared/domain/errors/domain.error';
import type { TransactionAmount } from '@modules/transactions/domain/value-objects/transaction-amount.vo';

/**
 * Valida las reglas de negocio de una transferencia
 * antes de guardar el borrador.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * La validación utiliza el saldo conocido
 * durante la captura.
 *
 * No garantiza la disponibilidad definitiva
 * de fondos al confirmar la transferencia.
 *
 * @param amountInCents - Importe solicitado.
 * @param balanceInCents - Saldo disponible.
 * @param recipientId - Identificador del destinatario.
 * @returns Mensaje de error o null cuando es válido.
 */
export function validateNewTransaction(
  amountInCents: number,
  balanceInCents: number,
  recipientId: string
): string | null {
  const balance: Result<Money, DomainError> = Money.create(balanceInCents);

  if (!balance.ok) {
    return 'No fue posible validar el saldo disponible.';
  }

  const policy: TransactionPolicy = new TransactionPolicy();
  const result: Result<TransactionAmount, DomainError> = policy.validate({
    amountInCents,
    balance: balance.value,
    recipientId,
  });

  if (result.ok) {
    return null;
  }

  switch (result.error.code) {
    case 'INVALID_AMOUNT':
      return 'El importe debe ser mayor que cero.';

    case 'INSUFFICIENT_FUNDS':
      return 'El importe supera tu saldo disponible.';

    case 'RECIPIENT_REQUIRED':
      return 'Selecciona un destinatario.';

    default:
      return 'No fue posible validar la transferencia.';
  }
}
