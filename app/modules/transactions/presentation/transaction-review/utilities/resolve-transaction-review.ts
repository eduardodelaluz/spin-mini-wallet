import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
import type { TransactionDraft } from '../../transaction-draft/contracts/transaction-draft.interface';
import { validateNewTransaction } from '../../new-transaction/utilities/validate-new-transaction';
import type { TransactionReviewState } from '../contracts/transaction-review-state.type';
/**
 * Construye el resumen sin modificar el borrador ni ejecutar dinero.
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * @param draft - Borrador actual.
 * @param contacts - Contactos favoritos.
 * @param balanceInCents - Saldo en centavos.
 * @returns Estado validado de revisión.
 */
export function resolveTransactionReview(
  draft: TransactionDraft,
  contacts: readonly ContactSummary[],
  balanceInCents: number
): TransactionReviewState {
  const recipient = contacts.find(
    (contact) => contact.id === draft.recipientId && contact.favorite
  );
  if (!recipient)
    return { status: 'invalid', message: 'El destinatario seleccionado ya no está disponible.' };
  const message = validateNewTransaction(draft.amountInCents, balanceInCents, recipient.id);
  if (message !== null) return { status: 'invalid', message };
  return {
    status: 'ready',
    summary: Object.freeze({
      recipient: Object.freeze({ ...recipient }),
      amountInCents: draft.amountInCents,
      balanceInCents,
      remainingBalanceInCents: balanceInCents - draft.amountInCents,
    }),
  };
}
