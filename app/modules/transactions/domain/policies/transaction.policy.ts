import type { TransactionValidationInput } from '../contracts/transaction-validation-input.interface';
import type { Result } from '@shared/domain/result/result.type';
import { TransactionAmount } from '../value-objects/transaction-amount.vo';
import { DomainError } from '@shared/domain/errors/domain.error';
import { failure } from '@shared/domain/result/failure';
import { success } from '@shared/domain/result/success';

/**
 * Agrupa las reglas de negocio requeridas antes
 * de confirmar una transferencia.
 *
 * @remarks
 * Implementa las reglas RN-001, RN-002 y RN-003.
 *
 * No realiza persistencia ni operaciones HTTP.
 */
export class TransactionPolicy {
  /**
   * Valida una solicitud de transferencia.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param input - Información de tipo
   * `TransactionValidationInput`.
   *
   * @returns Monto validado o error de dominio.
   */
  public validate(input: TransactionValidationInput): Result<TransactionAmount, DomainError> {
    const amount: Result<TransactionAmount, DomainError> = TransactionAmount.create(
      input.amountInCents
    );

    if (!amount.ok) {
      return amount;
    }

    if (!input.recipientId?.trim()) {
      return failure(new DomainError('RECIPIENT_REQUIRED', 'Debes seleccionar un destinatario.'));
    }

    if (amount.value.cents > input.balance.cents) {
      return failure(new DomainError('INSUFFICIENT_FUNDS', 'El saldo disponible es insuficiente.'));
    }

    return success(amount.value);
  }
}
