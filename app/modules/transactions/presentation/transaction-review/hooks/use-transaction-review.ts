'use client';
import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { useCancelTransactionDraft } from '../../transaction-draft/navigation/use-cancel-transaction-draft';
import { useRouter } from 'next/navigation';
import type { TransactionConfirmationGateway } from '../../../application/ports/transaction-confirmation-gateway.port';
import { useTransactionConfirmation } from './use-transaction-confirmation';
import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
import { useFavoriteContacts } from '@modules/contacts/presentation/favorite-contacts/hooks/use-favorite-contacts';
import {
  useTransactionDraftContext,
  useTransactionDraftStore,
} from '../../transaction-draft/hooks/use-transaction-draft-store';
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
 * @param confirmationGateway - Puerto de confirmación de la sesión.
 * @param sessionId - Identificador del contexto verificado.
 * @returns Controlador de revisión.
 */
export function useTransactionReview(
  balanceInCents: number,
  gateway: ContactsGateway,
  confirmationGateway?: TransactionConfirmationGateway,
  sessionId?: string
): TransactionReviewController {
  const router = useRouter();
  const draft = useTransactionDraftStore(selectTransactionDraft);
  const status = useTransactionDraftStore(selectTransactionDraftStatus);
  const store = useTransactionDraftContext();
  const cancelDraft = useCancelTransactionDraft();
  const query = useFavoriteContacts(gateway, status === 'draft');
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
    const current = store.getState();
    if (current.status === 'draft' && !current.isLeaving)
      router.replace(APPLICATION_ROUTES.newTransaction);
  }
  /** Cancela únicamente un borrador editable. */
  function cancel(): void {
    if (store.getState().status === 'draft') cancelDraft();
  }
  /** Reintenta la consulta remota. */
  function retry(): void {
    const current = store.getState();
    if (current.status === 'draft' && !current.isLeaving && query.isError && !query.isFetching) {
      void query.refetch();
    }
  }
  const state = resolveState();
  const confirmation = useTransactionConfirmation(
    state.status === 'ready' ? draft : null,
    confirmationGateway,
    sessionId
  );
  return { state, isFetching: query.isFetching, edit, cancel, retry, confirmation };
}
