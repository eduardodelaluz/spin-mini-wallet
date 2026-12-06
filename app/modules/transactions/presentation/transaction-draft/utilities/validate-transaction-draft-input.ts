import { TransactionAmount } from '@modules/transactions/domain/value-objects/transaction-amount.vo';
import type { SaveTransactionDraftInput } from '../contracts/save-transaction-draft-input.interface';
import { TransactionDraftError } from '../errors/transaction-draft.error';
import type { Result } from '@shared/domain/result/result.type';
import type { DomainError } from '@shared/domain/errors/domain.error';

/**
 * Verifica que los datos necesarios para guardar
 * un borrador sean consistentes.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Reutiliza el objeto de valor TransactionAmount
 * para evitar duplicar las reglas monetarias.
 *
 * No verifica el saldo disponible ni la propiedad
 * del destinatario, porque esas responsabilidades
 * corresponden al servidor.
 *
 * @param input - Información del borrador.
 * @throws TransactionDraftError Cuando los datos son inválidos.
 */
export function validateTransactionDraftInput(input: SaveTransactionDraftInput): void {
  const amount: Result<TransactionAmount, DomainError> = TransactionAmount.create(
    input.amountInCents
  );

  if (!amount.ok) {
    throw new TransactionDraftError('El importe del borrador no es válido.');
  }

  if (input.recipientId.trim().length === 0) {
    throw new TransactionDraftError('El destinatario es obligatorio.');
  }
}
