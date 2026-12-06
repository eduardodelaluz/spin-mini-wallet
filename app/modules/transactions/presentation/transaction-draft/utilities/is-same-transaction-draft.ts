import type { TransactionDraft } from '../contracts/transaction-draft.interface';
import type { SaveTransactionDraftInput } from '../contracts/save-transaction-draft-input.interface';

/**
 * Determina si los datos capturados corresponden
 * al mismo intento lógico de transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Permite conservar la clave de idempotencia
 * cuando los datos no han cambiado.
 *
 * @param draft - Borrador existente.
 * @param input - Información que se desea guardar.
 * @returns Verdadero cuando los datos coinciden.
 */
export function isSameTransactionDraft(
  draft: TransactionDraft | null,
  input: SaveTransactionDraftInput
): boolean {
  return (
    draft !== null &&
    draft.amountInCents === input.amountInCents &&
    draft.recipientId === input.recipientId
  );
}
