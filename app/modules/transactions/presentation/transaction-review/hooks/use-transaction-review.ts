'use client';
import { useContext } from 'react';
import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { TransactionDraftContext } from '../../transaction-draft/context/transaction-draft.context';
import { useRouter } from 'next/navigation';
import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
import { useFavoriteContacts } from '@modules/contacts/presentation/favorite-contacts/hooks/use-favorite-contacts';
import { useTransactionDraftStore } from '../../transaction-draft/hooks/use-transaction-draft-store';
import { selectTransactionDraft } from '../../transaction-draft/selectors/select-transaction-draft';
import { selectTransactionDraftStatus } from '../../transaction-draft/selectors/select-transaction-draft-status';
import type { TransactionReviewController } from '../contracts/transaction-review-controller.interface';
import type { TransactionReviewState } from '../contracts/transaction-review-state.type';
import { resolveTransactionReview } from '../utilities/resolve-transaction-review';
/**
 * Integra el estado local y remoto de revisión.
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * @param balanceInCents - Saldo disponible.
 * @param gateway - Puerto de contactos.
 * @returns Controlador de revisión.
 */
export function useTransactionReview(
  balanceInCents: number,
  gateway: ContactsGateway
): TransactionReviewController {
  const router = useRouter();
  const draft = useTransactionDraftStore(selectTransactionDraft);
  const status = useTransactionDraftStore(selectTransactionDraftStatus);
  const store = useContext(TransactionDraftContext);
  const query = useFavoriteContacts(gateway);
  /** @returns Estado derivado de los recursos actuales. */
  function resolveState(): TransactionReviewState {
    if (status === 'empty' || draft === null) return { status: 'empty' };
    if (status !== 'draft') return { status: 'locked' };
    if (query.isError) return { status: 'error' };
    if (query.data === undefined) return { status: 'loading' };
    return resolveTransactionReview(draft, query.data, balanceInCents);
  }
  /** Regresa a la edición. */
  function edit(): void {
    if (store?.getState().status === 'draft') router.replace(APPLICATION_ROUTES.newTransaction);
  }
  /** Cancela únicamente un borrador editable. */
  function cancel(): void {
    const current = store?.getState();
    if (current?.status === 'draft') {
      current.clearDraft();
      router.replace(APPLICATION_ROUTES.home);
    }
  }
  /** Reintenta la consulta remota. */
  function retry(): void {
    if (store?.getState().status === 'draft' && query.isError && !query.isFetching) {
      void query.refetch();
    }
  }
  return { state: resolveState(), isFetching: query.isFetching, edit, cancel, retry };
}
