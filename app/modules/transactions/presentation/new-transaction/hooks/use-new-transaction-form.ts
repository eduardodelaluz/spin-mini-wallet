'use client';

import { joiResolver } from '@hookform/resolvers/joi';
import { useRouter } from 'next/navigation';
import { useForm, type UseFormReturn, useWatch } from 'react-hook-form';
import type { SubmitEvent } from 'react';

import { APPLICATION_ROUTES } from '@config/navigation/application-routes.constant';
import { useTransactionDraftStore } from '../../transaction-draft/hooks/use-transaction-draft-store';
import { selectTransactionDraft } from '../../transaction-draft/selectors/select-transaction-draft';
import { selectTransactionDraftStatus } from '../../transaction-draft/selectors/select-transaction-draft-status';
import type { NewTransactionFormValues } from '../contracts/new-transaction-form-values.interface';
import type { NewTransactionFormController } from '../contracts/new-transaction-form-controller.interface';
import { createNewTransactionSchema } from '../schemas/create-new-transaction-schema';
import { formatDraftAmount } from '../utilities/format-draft-amount';
import { validateNewTransaction } from '../utilities/validate-new-transaction';
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import type { TransactionDraft } from '@modules/transactions/presentation/transaction-draft/contracts/transaction-draft.interface';
import type { TransactionDraftStatus } from '@modules/transactions/presentation/transaction-draft/types/transaction-draft-status.type';
import type { TransactionDraftStore } from '@modules/transactions/presentation/transaction-draft/types/transaction-draft-store.type';
import type { SaveTransactionDraftInput } from '@modules/transactions/presentation/transaction-draft/contracts/save-transaction-draft-input.interface';

/**
 * Coordina la captura y validación
 * de una nueva transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * No realiza solicitudes de confirmación
 * ni modifica el saldo del usuario.
 *
 * @param balanceInCents - Saldo disponible.
 * @param parseAmount - Conversor monetario.
 * @returns Controlador del formulario.
 */
export function useNewTransactionForm(
  balanceInCents: number,
  parseAmount: (amount: string) => number | null
): NewTransactionFormController {
  const router: AppRouterInstance = useRouter();
  const draft: TransactionDraft | null = useTransactionDraftStore(selectTransactionDraft);
  const status: TransactionDraftStatus = useTransactionDraftStore(selectTransactionDraftStatus);
  const saveDraft: (input: SaveTransactionDraftInput) => TransactionDraft =
    useTransactionDraftStore(
      (state: TransactionDraftStore): ((input: SaveTransactionDraftInput) => TransactionDraft) =>
        state.saveDraft
    );
  const clearDraft: () => void = useTransactionDraftStore(
    (state: TransactionDraftStore): (() => void) => state.clearDraft
  );
  const isLocked = status === 'submitting' || status === 'uncertain';
  const form: UseFormReturn<NewTransactionFormValues, unknown, NewTransactionFormValues> =
    useForm<NewTransactionFormValues>({
      resolver: joiResolver(createNewTransactionSchema()),
      defaultValues: {
        amount: draft ? formatDraftAmount(draft.amountInCents) : '',
        recipientId: draft?.recipientId ?? '',
      },
      mode: 'onBlur',
      reValidateMode: 'onChange',
    });
  const amount = useWatch({
    control: form.control,
    name: 'amount',
  });
  const recipientId = useWatch({
    control: form.control,
    name: 'recipientId',
  });
  const amountInCents: number | null = parseAmount(amount);
  const remainingBalanceInCents: number | null =
    amountInCents !== null && amountInCents > 0 && amountInCents <= balanceInCents
      ? balanceInCents - amountInCents
      : null;

  /**
   * Actualiza el destinatario seleccionado.
   *
   * @param selectedId - Identificador del contacto.
   */
  function selectRecipient(selectedId: string): void {
    if (isLocked) {
      return;
    }

    form.setValue('recipientId', selectedId, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  }

  /**
   * Valida y guarda el borrador de transferencia.
   *
   * @param values - Valores del formulario.
   */
  function submit(values: NewTransactionFormValues): void {
    if (isLocked) {
      return;
    }

    const cents: number | null = parseAmount(values.amount);

    if (cents === null) {
      form.setError('amount', {
        type: 'validate',
        message: 'El importe no es válido.',
      });

      return;
    }

    const error: string | null = validateNewTransaction(cents, balanceInCents, values.recipientId);

    if (error !== null) {
      form.setError('root.business', {
        type: 'business',
        message: error,
      });

      return;
    }

    try {
      saveDraft({
        amountInCents: cents,
        recipientId: values.recipientId,
      });
    } catch {
      form.setError('root.business', {
        type: 'state',
        message: 'No fue posible guardar el borrador.',
      });

      return;
    }

    router.push(APPLICATION_ROUTES.reviewTransaction);
  }

  /**
   * Procesa el evento de envío del formulario.
   *
   * @param event - Evento HTML del formulario.
   */
  function onSubmit(event: SubmitEvent<HTMLFormElement>): void {
    form.clearErrors('root.business');

    void form.handleSubmit(submit)(event);
  }

  /**
   * Cancela un borrador editable y regresa al inicio.
   */
  function cancel(): void {
    try {
      clearDraft();
    } catch {
      form.setError('root.business', {
        type: 'state',
        message: 'Existe una transferencia pendiente de resolución.',
      });

      return;
    }

    router.replace(APPLICATION_ROUTES.home);
  }

  return {
    form,
    recipientId,
    remainingBalanceInCents,
    isLocked,
    onSubmit,
    selectRecipient,
    cancel,
  };
}
